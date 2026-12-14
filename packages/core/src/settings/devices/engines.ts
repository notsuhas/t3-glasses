import type { TSettings } from "../schema.ts";

type TSttEngine = "system" | "whisper" | "glasses";

type TTtsEngine = "system" | "kokoro";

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

// T3 options fall back to the phone until the app has a JS frame source and T3 playback.
const STT: Partial<Record<string, TSttEngine>> = {
  "whisper-on-device": "whisper",
  glassesSpeech: "glasses",
};

const TTS: Partial<Record<string, TTtsEngine>> = { kokoro: "kokoro" };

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
