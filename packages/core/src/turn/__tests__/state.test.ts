import { expect, test } from "bun:test";

import { deriveTurnState, type TTurnEvent, type TTurnState } from "../index.ts";

test.each<[string, TTurnState, TTurnEvent, TTurnState]>([
  ["starts", { kind: "idle" }, { kind: "start" }, { kind: "listening" }],
  ["ends utterance", { kind: "listening" }, { kind: "utterance-ended" }, { kind: "transcribing" }],
  [
    "empty transcript",
    { kind: "transcribing" },
    { kind: "transcribed", text: " ", takeFrame: false },
    { kind: "idle" },
  ],
  [
    "requests a frame",
    { kind: "transcribing" },
    { kind: "transcribed", text: "look", takeFrame: true },
    { kind: "looking" },
  ],
  [
    "answers directly",
    { kind: "transcribing" },
    { kind: "transcribed", text: "hello", takeFrame: false },
    { kind: "answering" },
  ],
  ["frame is ready", { kind: "looking" }, { kind: "look-finished" }, { kind: "answering" }],
  [
    "waits briefly",
    { kind: "answering" },
    { kind: "dispatched", atMs: 500, quickAnswerSeconds: 8 },
    { kind: "answering", deadlineMs: 8500 },
  ],
  [
    "waits indefinitely",
    { kind: "answering" },
    { kind: "dispatched", atMs: 500, quickAnswerSeconds: null },
    { kind: "answering" },
  ],
  [
    "answers before timeout",
    { kind: "answering", deadlineMs: 8500 },
    { kind: "answer-ready", atMs: 8499 },
    { kind: "speaking" },
  ],
  [
    "timeout",
    { kind: "answering", deadlineMs: 8500 },
    { kind: "quick-answer-window-elapsed", atMs: 8500 },
    { kind: "acknowledging" },
  ],
  [
    "late answer is queued",
    { kind: "answering", deadlineMs: 8500 },
    { kind: "answer-ready", atMs: 8501 },
    { kind: "acknowledging" },
  ],
  [
    "speaks acknowledgement",
    { kind: "acknowledging" },
    { kind: "speech-started" },
    { kind: "speaking" },
  ],
  ["stops speaking", { kind: "speaking" }, { kind: "stop" }, { kind: "idle" }],
  ["stop only affects speech", { kind: "answering" }, { kind: "stop" }, { kind: "answering" }],
  [
    "ignores stale speech completion",
    { kind: "listening" },
    { kind: "speech-finished" },
    { kind: "listening" },
  ],
])("%s", (_name, state, event, expected) => {
  expect(deriveTurnState(state, event)).toEqual(expected);
});
