import { AppError } from "@repo/core/errors";
import type { ISttAdapter, TTranscript } from "@repo/core/slots";

import { prepareModel } from "./model.ts";
import { transcribeBatches } from "./transcription.ts";

interface IWhisperSttAdapter extends ISttAdapter {
  prepare(): Promise<void>;
}

export function createWhisperSttAdapter(): IWhisperSttAdapter {
  return {
    describe: () => ({
      id: "whisper-on-device",
      label: "Whisper",
      latency: "slow",
      data: "device",
      cost: "free",
      offline: true,
      notes: "Downloads a 148 MB model on first use. Transcribes completed utterances.",
    }),

    async prepare() {
      try {
        await prepareModel();
      } catch {
        throw new AppError("audio_unavailable", "The Whisper model could not be downloaded.");
      }
    },

    async *transcribe(_frames, language, signal): AsyncGenerator<TTranscript> {
      if (signal.aborted) return;

      try {
        yield* transcribeBatches(language, signal);
      } catch {
        if (!signal.aborted)
          throw new AppError("audio_unavailable", "Whisper transcription failed.");
      }
    },
  };
}
