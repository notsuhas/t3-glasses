import { describe, expect, test } from "bun:test";

import { deriveGateConfig } from "../config.ts";

describe("deriveGateConfig", () => {
  test.each([
    [
      "defaults",
      {},
      { threshold: 0.5, negThreshold: 0.35, minSpeechChunks: 8, minSilenceChunks: 22 },
    ],
    [
      "custom",
      { threshold: 0.6, silenceMs: 320, minSpeechMs: 64 },
      { threshold: 0.6, negThreshold: 0.45, minSpeechChunks: 2, minSilenceChunks: 10 },
    ],
    [
      "clamped high",
      { threshold: 2 },
      { threshold: 0.95, negThreshold: 0.8, minSpeechChunks: 8, minSilenceChunks: 22 },
    ],
    [
      "clamped low",
      { threshold: 0, silenceMs: 0, minSpeechMs: 0 },
      { threshold: 0.05, negThreshold: 0.025, minSpeechChunks: 1, minSilenceChunks: 1 },
    ],
  ])("%s", (_name, options, expected) => {
    const config = deriveGateConfig(options);

    expect(config.threshold).toBeCloseTo(expected.threshold);
    expect(config.negThreshold).toBeCloseTo(expected.negThreshold);
    expect(config.minSpeechChunks).toBe(expected.minSpeechChunks);
    expect(config.minSilenceChunks).toBe(expected.minSilenceChunks);
  });
});
