import { expect, test } from "bun:test";

import type { TTranscript } from "@repo/core/slots";

import { deriveTranscript } from "../transcript.ts";

test("partials replace the open segment and finals commit it", () => {
  const steps: [TTranscript, string][] = [
    [{ kind: "partial", text: "open the" }, "open the"],
    [{ kind: "partial", text: "open the login" }, "open the login"],
    [{ kind: "final", text: "Open the login fix." }, "Open the login fix."],
    [{ kind: "partial", text: " and ship" }, "Open the login fix. and ship"],
    [{ kind: "final", text: "" }, "Open the login fix."],
  ];

  let state = { done: "", text: "" };

  for (const [next, text] of steps) {
    state = deriveTranscript(state, next);

    expect(state.text).toBe(text);
  }
});
