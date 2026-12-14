import { createGlassesSttAdapter } from "@repo/adapter-stt-glasses";
import { createSystemSttAdapter } from "@repo/adapter-stt-system";
import { createWhisperSttAdapter } from "@repo/adapter-stt-whisper";
import { createKokoroTtsAdapter } from "@repo/adapter-tts-kokoro";
import { createSystemTtsAdapter } from "@repo/adapter-tts-system";
import { createSileroVadAdapter } from "@repo/adapter-vad-silero";
import { createOpenWakeWordWakeWordAdapter } from "@repo/adapter-wake-word-openwakeword";
import { createPhraseWakeWordAdapter } from "@repo/adapter-wake-word-phrase";
import type { ISpeechEngines } from "@repo/core/settings";
import type { ISttAdapter, ITriggerAdapter, ITtsAdapter, IWakeWordAdapter } from "@repo/core/slots";
import { createKeepAlive, createSystemTriggerAdapter, system } from "@repo/native-system";

import { now } from "./platform/clock.ts";

type TWakeWordEngine = NonNullable<ISpeechEngines["wakeWord"]>;

const stt: Record<ISpeechEngines["stt"], ISttAdapter> = {
  system: createSystemSttAdapter(),
  whisper: createWhisperSttAdapter(),
  glasses: createGlassesSttAdapter(),
};

const tts: Record<ISpeechEngines["tts"], ITtsAdapter> = {
  system: createSystemTtsAdapter(),
  kokoro: createKokoroTtsAdapter(),
};

const openWakeWord = createOpenWakeWordWakeWordAdapter();

type TWakeWordFactory = (sttEngine: ISpeechEngines["stt"], language: string) => IWakeWordAdapter;

const wakeWord: Record<TWakeWordEngine, TWakeWordFactory> = {
  "open-wake-word": () => openWakeWord,
  phrase: (sttEngine, language) => createPhraseWakeWordAdapter(stt[sttEngine], language),
};

export const vad = createSileroVadAdapter();

export const triggers: ITriggerAdapter = createSystemTriggerAdapter({ native: system, now });

export const keepAlive = createKeepAlive(system);

export const backgroundReady = (ready: boolean) => system.setBackgroundReady(ready);

export function sttAdapter(engine: ISpeechEngines["stt"]) {
  return stt[engine];
}

export function ttsAdapter(engine: ISpeechEngines["tts"]) {
  return tts[engine];
}

export function wakeWordAdapter(
  engine: TWakeWordEngine,
  sttEngine: ISpeechEngines["stt"],
  language: string,
) {
  return wakeWord[engine](sttEngine, language);
}
