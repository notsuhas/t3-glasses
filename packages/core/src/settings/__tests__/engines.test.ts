import { expect, test } from "bun:test";

import { deriveSpeechEngines, type ISpeechEngines } from "../index.ts";

test.each<[string, string, boolean, string, ISpeechEngines]>([
  [
    "speech-analyzer",
    "phone",
    true,
    "open-wake-word",
    { stt: "system", tts: "system", wakeWord: "open-wake-word" },
  ],
  [
    "whisper-on-device",
    "kokoro",
    true,
    "phrase",
    { stt: "whisper", tts: "kokoro", wakeWord: "phrase" },
  ],
  [
    "glassesSpeech",
    "unknown",
    true,
    "unknown",
    { stt: "glasses", tts: "system", wakeWord: "open-wake-word" },
  ],
  ["t3", "t3", false, "phrase", { stt: "t3", tts: "t3" }],
  ["unknown", "phone", false, "phrase", { stt: "system", tts: "system" }],
])("stt %s, tts %s, wake %s %s", (stt, tts, wakeWord, wakeWordEngine, expected) => {
  const settings = { speech: { stt, tts }, triggers: { wakeWord, wakeWordEngine } };

  expect(deriveSpeechEngines(settings)).toEqual(expected);
});
