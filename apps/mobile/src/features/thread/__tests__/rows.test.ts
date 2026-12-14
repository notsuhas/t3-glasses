import { expect, test } from "bun:test";

import { deriveRows } from "../rows.ts";

const live = [
  { id: "a", role: "user" },
  { id: "b", role: "assistant" },
];

test.each([
  [
    "live, still loading",
    { status: "running", demo: false, messages: undefined, turns: 0 },
    ["loading"],
  ],
  [
    "live, no messages",
    { status: "idle", demo: false, messages: [], turns: 0 },
    ["empty", "feedback"],
  ],
  [
    "live, running",
    { status: "running", demo: false, messages: live, turns: 0 },
    ["a", "b", "feedback", "steer"],
  ],
  [
    "live, needs approval",
    { status: "needsApproval", demo: false, messages: live, turns: 0 },
    ["a", "b", "approval"],
  ],
  [
    "demo, done with a follow-up",
    { status: "done", demo: true, messages: undefined, turns: 1 },
    ["transcript", "result", "feedback", "turn-0"],
  ],
] as const)("%s", (_, input, keys) => {
  expect(
    deriveRows({ ...input, messages: input.messages && [...input.messages] }).map((row) => row.key),
  ).toEqual([...keys]);
});

test("user messages render as bubbles, everything else as replies", () => {
  const rows = deriveRows({ status: "done", demo: false, messages: live, turns: 0 });

  expect(rows.slice(0, 2)).toEqual([
    { kind: "message", key: "a", mine: true },
    { kind: "message", key: "b", mine: false },
  ]);
});
