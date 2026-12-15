import { randomUUID } from "expo-crypto";

import type { IRealtimeTools } from "@repo/core/slots";
import type { TRealtimeEngine } from "@repo/core/turn";
import { audio, encodePcm, pcmFrames } from "@repo/native-audio";

import { realtimeAdapter, vad } from "../../adapters.ts";
import { schedule } from "../../platform/clock.ts";

const IDLE_MS = 10_000;

async function watchSpeech(signal: AbortSignal, onSpeech: () => void) {
  for await (const _ of vad.watch({}, signal)) onSpeech();
}

// Mic in and speaker out run through the audio host until neither side speaks for a while.
export async function converse(
  engine: TRealtimeEngine,
  tools: IRealtimeTools,
  instructions: string,
) {
  const controller = new AbortController();
  const { signal } = controller;

  let utterance = randomUUID();
  let stopIdle = () => {};

  function rearm() {
    stopIdle();
    stopIdle = schedule(() => controller.abort(), IDLE_MS);
  }

  const adapter = realtimeAdapter(engine, {
    instructions,
    onBargeIn: () => {
      utterance = randomUUID();
      void audio.stopPlayback().catch(() => undefined);
    },
  });

  rearm();
  void watchSpeech(signal, rearm).catch(() => undefined);

  try {
    for await (const frame of adapter.converse(pcmFrames(signal), tools, signal)) {
      rearm();

      await audio.play({
        utteranceId: utterance,
        pcmBase64: encodePcm(frame.samples),
        sampleRate: frame.sampleRateHz,
        channels: 1,
      });
    }
  } catch (error) {
    if (!signal.aborted) throw error;
  } finally {
    stopIdle();
    controller.abort();

    await audio.finishUtterance(utterance).catch(() => undefined);
  }
}
