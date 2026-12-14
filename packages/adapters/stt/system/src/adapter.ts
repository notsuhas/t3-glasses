import { AppError } from "@repo/core/errors";
import { type ISttAdapter, type TTranscript } from "@repo/core/slots";

import { openRecognition } from "./recognition.ts";

export function createSystemSttAdapter(): ISttAdapter {
  return {
    describe: () => ({
      id: "speech-analyzer",
      label: "System speech recognition",
      latency: "fast",
      data: process.env.EXPO_OS === "android" ? "cloud" : "device",
      cost: "free",
      offline: process.env.EXPO_OS !== "android",
      notes:
        "iOS uses downloaded on-device assets. Android may use the network or its own microphone.",
    }),

    // Native capture belongs to the listening adapter.
    async *transcribe(_frames, language, signal): AsyncGenerator<TTranscript> {
      if (signal.aborted) return;

      try {
        yield* openRecognition(language, signal);
      } catch {
        if (!signal.aborted) {
          throw new AppError("audio_unavailable", "System speech recognition failed.");
        }
      }
    },
  };
}
