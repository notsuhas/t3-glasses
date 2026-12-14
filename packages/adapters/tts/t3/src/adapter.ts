import { AppError } from "@repo/core/errors";
import type { ITtsAdapter, IVoiceOptions } from "@repo/core/slots";
import type { IPlaybackChunk } from "@repo/native-audio";

import { decodeMp3, type TDecode } from "./decode.ts";
import {
  listVoices,
  startSynthesis,
  type IT3VoiceServer,
  type TSynthesisProvider,
} from "./http.ts";
import { playStream, type IPlayback } from "./playback.ts";

const OPTION = {
  id: "t3",
  label: "T3",
  latency: "fast",
  data: "home",
  cost: "free",
  offline: false,
} satisfies ReturnType<ITtsAdapter["describe"]>;

interface IT3TtsOptions extends IT3VoiceServer {
  provider: TSynthesisProvider;
  model?: string;
  createId(): string;
  playback: IPlayback;
  decode?: TDecode;
}

interface IUtterance {
  controller: AbortController;
  done: Promise<void>;
}

interface IT3TtsAdapter extends ITtsAdapter {
  listVoices: (signal: AbortSignal) => ReturnType<typeof listVoices>;
  stop: () => Promise<void>;
}

export function createT3TtsAdapter(options: IT3TtsOptions): IT3TtsAdapter {
  let current: IUtterance | undefined;

  async function stop(): Promise<void> {
    const utterance = current;

    if (!utterance) return;

    utterance.controller.abort();

    await utterance.done.catch(() => {});
  }

  function speak(text: string, voice: IVoiceOptions, signal: AbortSignal): Promise<void> {
    signal.throwIfAborted();

    if (!text.trim()) return Promise.resolve();

    const prior = stop();
    const controller = new AbortController();
    const onAbort = () => controller.abort(signal.reason);

    signal.addEventListener("abort", onAbort, { once: true });

    const done = prior
      .then(async () => {
        controller.signal.throwIfAborted();

        await synthesize(options, text, voice, controller.signal);
      })
      .finally(() => {
        signal.removeEventListener("abort", onAbort);

        if (current?.controller === controller) current = undefined;
      });

    current = { controller, done };

    return done;
  }

  return {
    describe: () => OPTION,
    listVoices: (signal) => listVoices(options, signal),
    speak,
    stop,
  };
}

async function synthesize(
  options: IT3TtsOptions,
  text: string,
  voice: IVoiceOptions,
  signal: AbortSignal,
): Promise<void> {
  const { provider, model = "", playback, decode = decodeMp3 } = options;

  const audio = await startSynthesis(
    options,
    provider,
    {
      text,
      model,
      voice: voice.voiceId ?? "",
      speed: Math.min(1.5, Math.max(0.7, voice.speed)),
      language: voice.language,
    },
    signal,
  );

  const utteranceId = options.createId();

  try {
    await playStream(playback, utteranceId, (playSignal) => decode(audio, playSignal), signal);
  } catch (error) {
    signal.throwIfAborted();

    if (error instanceof AppError) throw error;

    throw new AppError("audio_unavailable", "Could not play T3 speech");
  }
}

export type TPcmPlayback = Omit<IPlaybackChunk, "utteranceId">;
