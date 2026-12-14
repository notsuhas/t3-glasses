import { describe, expect, test } from "bun:test";

import { toTokenChunks } from "../tokens.ts";

describe("toTokenChunks", () => {
  test.each([
    ["one sentence", "ab.", [[0, 43, 44, 4, 0]]],
    [
      "sentence per chunk",
      "a. b!",
      [
        [0, 43, 4, 0],
        [0, 44, 5, 0],
      ],
    ],
    ["unknown symbols dropped", "a#g", [[0, 43, 0]]],
    ["empty", "  ", []],
  ])("%s", (_name, phonemes, expected) => {
    expect(toTokenChunks(phonemes)).toEqual(expected);
  });

  test("long sentence splits at the last space", () => {
    const chunks = toTokenChunks(`${"a".repeat(400)} ${"b".repeat(200)}`);

    expect(chunks.map((ids) => ids.length)).toEqual([402, 202]);
  });
});
