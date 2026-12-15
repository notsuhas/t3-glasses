import type { TSettings } from "../schema.ts";

type TSttEngine = "system" | "whisper" | "glasses" | "t3";

type TTtsEngine = "system" | "kokoro" | "t3";

type TWakeWordEngine = "open-wake-word" | "phrase";

export interface ISpeechEngines {
  stt: TSttEngine;
  tts: TTtsEngine;
  wakeWord?: TWakeWordEngine;
}

interface IEngineSettings {
  speech: Pick<TSettings["speech"], "stt" | "tts">;
  triggers: Pick<TSettings["triggers"], "wakeWord" | "wakeWordEngine">;
}

const STT: Partial<Record<string, TSttEngine>> = {
  "whisper-on-device": "whisper",
  glassesSpeech: "glasses",
  t3: "t3",
};

const TTS: Partial<Record<string, TTtsEngine>> = { kokoro: "kokoro", t3: "t3" };

const WAKE_WORD: Partial<Record<string, TWakeWordEngine>> = { phrase: "phrase" };

export function deriveSpeechEngines(settings: IEngineSettings): ISpeechEngines {
  const { speech, triggers } = settings;

  const engines: ISpeechEngines = {
    stt: STT[speech.stt] ?? "system",
    tts: TTS[speech.tts] ?? "system",
  };

  if (!triggers.wakeWord) return engines;

  return { ...engines, wakeWord: WAKE_WORD[triggers.wakeWordEngine] ?? "open-wake-word" };
}
