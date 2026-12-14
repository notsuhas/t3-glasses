import type { ISpeechEngines } from "@repo/core/settings";
import type { IPcmFrame, IVoiceOptions, IWakeWordOptions, TTranscript } from "@repo/core/slots";

import { sttAdapter, ttsAdapter, vad, wakeWordAdapter } from "../../adapters.ts";

type TEngine<K extends keyof ISpeechEngines> = NonNullable<ISpeechEngines[K]>;

let speaking: AbortController | undefined;

// PCM reaches the selected engines through the native audio host, not JS.
async function* nativeFrames(): AsyncGenerator<IPcmFrame> {}

export function hush() {
  speaking?.abort();
}

export async function say(
  engine: TEngine<"tts">,
  text: string,
  voice: IVoiceOptions,
  signal: AbortSignal,
) {
  hush();

  const controller = new AbortController();

  speaking = controller;

  try {
    await ttsAdapter(engine).speak(text, voice, AbortSignal.any([signal, controller.signal]));
  } finally {
    if (speaking === controller) speaking = undefined;
  }
}

export async function interruptOnSpeech(signal: AbortSignal) {
  for await (const event of vad.watch({}, signal)) {
    if (event.kind === "start") hush();
  }
}

export async function listen(
  engine: TEngine<"stt">,
  language: string,
  signal: AbortSignal,
  onTranscript: (transcript: TTranscript) => void,
) {
  for await (const transcript of sttAdapter(engine).transcribe(nativeFrames(), language, signal)) {
    onTranscript(transcript);
  }
}

export async function awaitWakeWord(
  engines: Pick<ISpeechEngines, "stt"> & { wakeWord: TEngine<"wakeWord"> },
  language: string,
  options: IWakeWordOptions,
  signal: AbortSignal,
  onWake: () => void,
) {
  const adapter = wakeWordAdapter(engines.wakeWord, engines.stt, language);

  for await (const _ of adapter.detect(nativeFrames(), options, signal)) onWake();
}
