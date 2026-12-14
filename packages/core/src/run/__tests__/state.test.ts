import { expect, test } from "bun:test";

import { deriveRunState, type TRunEvent, type TRunState } from "../index.ts";

test.each<[TRunState | undefined, TRunEvent, TRunState]>([
  [undefined, { kind: "dispatched" }, "dispatched"],
  ["dispatched", { kind: "running" }, "running"],
  ["running", { kind: "needs-you", prompt: "Approve edits?" }, "needs-you"],
  ["needs-you", { kind: "running" }, "running"],
  ["needs-you", { kind: "cancelled" }, "cancelled"],
  ["dispatched", { kind: "finished" }, "finished"],
  ["running", { kind: "failed" }, "failed"],
  ["running", { kind: "dispatched" }, "running"],
  ["finished", { kind: "running" }, "finished"],
])("%s with %j becomes %s", (state, event, expected) => {
  expect(deriveRunState(state, event)).toBe(expected);
});
