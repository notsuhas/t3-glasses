import { describe, expect, test } from "bun:test";

import { deriveSynthesis } from "../voice.ts";

describe("deriveSynthesis", () => {
  test.each([
    ["US default", { language: "en-US", speed: 1 }, "af_heart.bin", 1],
    ["British default", { language: "en-GB", speed: 1.2 }, "bf_emma.bin", 1.2],
    ["chosen voice", { language: "en-US", voiceId: "am_michael", speed: 3 }, "am_michael.bin", 2],
    ["unknown voice", { language: "en", voiceId: "nope", speed: Number.NaN }, "af_heart.bin", 1],
    ["slowest", { language: "en-US", speed: 0.1 }, "af_heart.bin", 0.5],
  ])("%s", (_name, options, file, speed) => {
    expect(deriveSynthesis(options)).toMatchObject({ kind: "ready", voice: { name: file }, speed });
  });

  test("other languages are refused", () => {
    expect(deriveSynthesis({ language: "de-DE", speed: 1 })).toEqual({
      kind: "unsupported",
      language: "de-DE",
    });
  });
});
