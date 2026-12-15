import { deriveSpeechEngines, type ISpeechEngines } from "@repo/core/settings";
import type { IVoiceOptions, IWakeWordOptions, TTranscript } from "@repo/core/slots";
import { pcmFrames } from "@repo/native-audio";

import { sttAdapter, ttsAdapter, vad, wakeWordAdapter } from "../../adapters.ts";
import { useSettings } from "../preferences.ts";

type TEngine<K extends keyof ISpeechEngines> = NonNullable<ISpeechEngines[K]>;

let speaking: AbortController | undefined;

export function hush() {
  speaking?.abort();
}

async function say(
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

async function interruptOnSpeech(signal: AbortSignal) {
  for await (const event of vad.watch({}, signal)) {
    if (event.kind === "start") hush();
  }
}

// Speaks in the chosen voice; talking over it cuts it off when barge-in is on.
export async function reply(text: string) {
  const { settings } = useSettings.getState();
  const { language, speed, voiceId, bargeIn } = settings.speech;
  const controller = new AbortController();

  if (bargeIn) void interruptOnSpeech(controller.signal).catch(() => undefined);

  try {
    const voice = { language, speed, ...(voiceId ? { voiceId } : {}) };

    await say(deriveSpeechEngines(settings).tts, text, voice, controller.signal);
  } finally {
    controller.abort();
  }
}

// Mic frames stop with `mic`; the engine may still finish transcribing until `signal`.
export async function listen(
  engine: TEngine<"stt">,
  language: string,
  mic: AbortSignal,
  signal: AbortSignal,
  onTranscript: (transcript: TTranscript) => void,
) {
  const frames = pcmFrames(AbortSignal.any([mic, signal]));

  for await (const transcript of sttAdapter(engine).transcribe(frames, language, signal)) {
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

  for await (const _ of adapter.detect(pcmFrames(signal), options, signal)) onWake();
}
