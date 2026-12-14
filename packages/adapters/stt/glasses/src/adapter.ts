import { AppError } from "@repo/core/errors";
import { type ISttAdapter, type TTranscript } from "@repo/core/slots";

import { transcribeGlasses } from "./session.ts";

export function createGlassesSttAdapter(): ISttAdapter {
  return {
    describe: () => ({
      id: "glassesSpeech",
      label: "Glasses speech recognition",
      latency: "fast",
      data: "device",
      cost: "free",
      offline: false,
      notes: "Requires an active glasses session. Recognition restarts after the DAT time limit.",
    }),

    async *transcribe(_frames, _language, signal): AsyncGenerator<TTranscript> {
      if (signal.aborted) return;

      try {
        yield* transcribeGlasses(signal);
      } catch {
        if (!signal.aborted) {
          throw new AppError("glasses_unavailable", "Glasses speech recognition failed.");
        }
      }
    },
  };
}
