import { expect, test } from "bun:test";

import type { ISttAdapter, TTranscript } from "@repo/core/slots";

import { createPhraseWakeWordAdapter } from "../adapter.ts";

test("emits once across revisions and allows the phrase again after a final transcript", async () => {
  const transcripts: TTranscript[] = [
    { kind: "partial", text: "hey" },
    { kind: "partial", text: "hey jarvis" },
    { kind: "partial", text: "hey jarvis open this" },
    { kind: "final", text: "hey jarvis open this" },
    { kind: "final", text: "hey jarvis" },
  ];

  const frames: AsyncIterable<never> = {
    [Symbol.asyncIterator]: () => ({ next: async () => ({ done: true, value: undefined }) }),
  };

  const { signal } = new AbortController();

  let cursor = 0;

  const stt: ISttAdapter = {
    describe: () => ({
      id: "test",
      label: "Test STT",
      latency: "fast",
      data: "device",
      cost: "free",
      offline: true,
    }),
    async *transcribe(input, language, receivedSignal) {
      expect(input).toBe(frames);
      expect(language).toBe("en-US");
      expect(receivedSignal).toBe(signal);

      for (const transcript of transcripts) {
        cursor++;

        yield transcript;
      }
    },
  };

  const adapter = createPhraseWakeWordAdapter(stt, "en-US");
  const matches: number[] = [];

  for await (const _ of adapter.detect(frames, { phrase: "hey jarvis", sensitivity: 0 }, signal)) {
    matches.push(cursor);
  }

  expect(matches).toEqual([2, 5]);
});
