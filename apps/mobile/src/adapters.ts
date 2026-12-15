import { randomUUID } from "expo-crypto";

import { createDirectModelAdapter } from "@repo/adapter-brain-direct-model";
import { createGeminiLiveRealtimeAdapter } from "@repo/adapter-realtime-gemini-live";
import { createOpenAiRealtimeAdapter } from "@repo/adapter-realtime-openai";
import { createGlassesSttAdapter } from "@repo/adapter-stt-glasses";
import { createSystemSttAdapter } from "@repo/adapter-stt-system";
import { createT3SttAdapter } from "@repo/adapter-stt-t3";
import { createWhisperSttAdapter } from "@repo/adapter-stt-whisper";
import { createKokoroTtsAdapter } from "@repo/adapter-tts-kokoro";
import { createSystemTtsAdapter } from "@repo/adapter-tts-system";
import { createT3TtsAdapter } from "@repo/adapter-tts-t3";
import { createSileroVadAdapter } from "@repo/adapter-vad-silero";
import { createOpenWakeWordWakeWordAdapter } from "@repo/adapter-wake-word-openwakeword";
import { createPhraseWakeWordAdapter } from "@repo/adapter-wake-word-phrase";
import { AppError } from "@repo/core/errors";
import type { ISpeechEngines, TSettings } from "@repo/core/settings";
import type {
  IRealtimeAdapter,
  ISttAdapter,
  ITriggerAdapter,
  ITtsAdapter,
  IWakeWordAdapter,
} from "@repo/core/slots";
import { audio } from "@repo/native-audio";
import { createKeepAlive, createSystemTriggerAdapter, system } from "@repo/native-system";

import { now } from "./platform/clock.ts";
import { openSocket, stream, textSocket, timers } from "./platform/transport.ts";
import { readSecret } from "./state/secrets.ts";

type TWakeWordEngine = NonNullable<ISpeechEngines["wakeWord"]>;

type TRealtimeEngine = Exclude<TSettings["speech"]["realtime"], "off">;

interface IT3Voice {
  stt: ISttAdapter;
  tts: ITtsAdapter;
}

interface IRealtimeTurn {
  instructions: string;
  onBargeIn: () => void;
}

let t3Voice: IT3Voice | undefined;

function t3() {
  if (!t3Voice) throw new AppError("t3_unreachable", "Offline");

  return t3Voice;
}

const stt: Record<ISpeechEngines["stt"], () => ISttAdapter> = {
  system: () => systemStt,
  whisper: () => whisperStt,
  glasses: () => glassesStt,
  t3: () => t3().stt,
};

const systemStt = createSystemSttAdapter();
const whisperStt = createWhisperSttAdapter();
const glassesStt = createGlassesSttAdapter();

const tts: Record<ISpeechEngines["tts"], () => ITtsAdapter> = {
  system: () => systemTts,
  kokoro: () => kokoroTts,
  t3: () => t3().tts,
};

const systemTts = createSystemTtsAdapter();
const kokoroTts = createKokoroTtsAdapter();

const openWakeWord = createOpenWakeWordWakeWordAdapter();

type TWakeWordFactory = (sttEngine: ISpeechEngines["stt"], language: string) => IWakeWordAdapter;

const wakeWord: Record<TWakeWordEngine, TWakeWordFactory> = {
  "open-wake-word": () => openWakeWord,
  phrase: (sttEngine, language) => createPhraseWakeWordAdapter(stt[sttEngine](), language),
};

const realtime: Record<TRealtimeEngine, (turn: IRealtimeTurn) => IRealtimeAdapter> = {
  openai: (turn) =>
    createOpenAiRealtimeAdapter({
      ...turn,
      getApiKey: () => readSecret("openai"),
      openSocket,
      timers,
    }),
  "gemini-live": (turn) =>
    createGeminiLiveRealtimeAdapter({
      ...turn,
      getApiKey: () => readSecret("gemini-live"),
      openSocket,
      timers,
    }),
};

export const vad = createSileroVadAdapter();

export const triggers: ITriggerAdapter = createSystemTriggerAdapter({ native: system, now });

export const keepAlive = createKeepAlive(system);

export const backgroundReady = (ready: boolean) => system.setBackgroundReady(ready);

// The T3 speech engines follow the connected server; returns a disconnect.
export function connectT3Voice(baseUrl: string, token: string) {
  const voice: IT3Voice = {
    stt: createT3SttAdapter({ baseUrl, token, fetch: stream, openSocket: textSocket, timers }),
    tts: createT3TtsAdapter({
      baseUrl,
      token,
      fetch: stream,
      provider: "local",
      createId: randomUUID,
      playback: audio,
    }),
  };

  t3Voice = voice;

  return () => {
    if (t3Voice === voice) t3Voice = undefined;
  };
}

export function sttAdapter(engine: ISpeechEngines["stt"]) {
  return stt[engine]();
}

export function ttsAdapter(engine: ISpeechEngines["tts"]) {
  return tts[engine]();
}

export function wakeWordAdapter(
  engine: TWakeWordEngine,
  sttEngine: ISpeechEngines["stt"],
  language: string,
) {
  return wakeWord[engine](sttEngine, language);
}

export function realtimeAdapter(engine: TRealtimeEngine, turn: IRealtimeTurn) {
  return realtime[engine](turn);
}

export function directModelAdapter(baseUrl: string, model: string) {
  return createDirectModelAdapter({
    baseUrl,
    model,
    getApiKey: () => readSecret("direct"),
    fetch: stream,
  });
}
