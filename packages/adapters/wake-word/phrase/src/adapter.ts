import type { ISttAdapter, IWakeWordAdapter } from "@repo/core/slots";

import { matchesPhrase } from "./match.ts";

export function createPhraseWakeWordAdapter(stt: ISttAdapter, language: string): IWakeWordAdapter {
  return {
    describe: () => {
      const source = stt.describe();

      return {
        id: "phrase",
        label: "Transcript phrase",
        latency: source.latency,
        data: source.data,
        cost: source.cost,
        offline: source.offline,
      };
    },

    async *detect(frames, options, signal): AsyncGenerator<void> {
      let triggered = false;

      for await (const transcript of stt.transcribe(frames, language, signal)) {
        if (signal.aborted) return;

        const matches: boolean =
          !triggered && matchesPhrase(transcript.text, options.phrase, options.sensitivity);

        triggered = transcript.kind === "partial" && (triggered || matches);

        if (matches) yield;
      }
    },
  };
}
