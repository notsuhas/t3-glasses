import { describe, expect, test } from "bun:test";

import { deriveWakeConfig } from "../config.ts";

describe("deriveWakeConfig", () => {
  test.each([
    ["default phrase", { phrase: "hey jarvis", sensitivity: 0.5 }, "hey_jarvis_v0.1", 0.5],
    ["phrase is normalised", { phrase: "Hey, Jarvis!", sensitivity: 0.7 }, "hey_jarvis_v0.1", 0.3],
    [
      "model id wins",
      { phrase: "hey jarvis", sensitivity: 0.5, modelId: "alexa_v0.1" },
      "alexa_v0.1",
      0.5,
    ],
    ["threshold floor", { phrase: "alexa", sensitivity: 1 }, "alexa_v0.1", 0.1],
    ["threshold ceiling", { phrase: "hey mycroft", sensitivity: 0 }, "hey_mycroft_v0.1", 0.9],
  ])("%s", (_name, options, modelId, threshold) => {
    const config = deriveWakeConfig(options);

    expect(config.kind === "ready" && config.model.id).toBe(modelId);
    expect(config.kind === "ready" && config.threshold).toBeCloseTo(threshold);
  });

  test("unknown phrase", () => {
    expect(deriveWakeConfig({ phrase: "ok computer", sensitivity: 0.5 })).toEqual({
      kind: "unknown",
      requested: "ok computer",
    });
  });
});
