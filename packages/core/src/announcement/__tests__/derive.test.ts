import { expect, test } from "bun:test";

import type { TRunEvent } from "../../run/index.ts";
import { DEFAULT_SETTINGS } from "../../settings/index.ts";
import { deriveAnnouncement } from "../index.ts";

const finished = {
  kind: "finished",
  summary: "Fixed login.",
  reply: "Fixed login. Added a regression test.",
} satisfies TRunEvent;

const available = { glassesOn: true, audioAvailable: true };
const unavailable = { glassesOn: false, audioAvailable: true };
const standard = DEFAULT_SETTINGS;

test.each<
  [
    string,
    TRunEvent,
    Parameters<typeof deriveAnnouncement>[1],
    Parameters<typeof deriveAnnouncement>[2],
    ReturnType<typeof deriveAnnouncement>,
  ]
>([
  [
    "queues summary",
    finished,
    standard,
    available,
    { kind: "queue", message: { id: "summary", text: "Fixed login." } },
  ],
  [
    "shows notification with glasses off",
    finished,
    standard,
    unavailable,
    { kind: "notification", message: { id: "summary", text: "Fixed login." } },
  ],
  [
    "reads full answer by choice",
    finished,
    { ...standard, assistant: { ...standard.assistant, announcementDetail: "full" } },
    available,
    { kind: "queue", message: { id: "summary", text: "Fixed login. Added a regression test." } },
  ],
  [
    "honors no completion announcements",
    finished,
    { ...standard, assistant: { ...standard.assistant, announceWhenDone: false } },
    available,
    { kind: "none" },
  ],
  [
    "avoids repeating a quick answer",
    finished,
    standard,
    { ...available, answeredInTurn: true },
    { kind: "none" },
  ],
  [
    "honors notification toggle",
    finished,
    { ...standard, notifications: { ...standard.notifications, runFinished: false } },
    unavailable,
    { kind: "none" },
  ],
  [
    "reports failures",
    { kind: "failed" },
    standard,
    available,
    { kind: "queue", message: { id: "run-failed" } },
  ],
  ["omits progress", { kind: "running" }, standard, available, { kind: "none" }],
  [
    "approval notifications show the command",
    { kind: "needs-you", prompt: "Approve running \x60bun test\x60?" },
    standard,
    unavailable,
    {
      kind: "notification",
      message: { id: "needs-approval", prompt: "Approve running bun test?" },
    },
  ],
  [
    "announces approvals without code",
    { kind: "needs-you", prompt: "Approve running \x60bun test\x60?" },
    standard,
    available,
    { kind: "queue", message: { id: "needs-approval", prompt: "Approve running?" } },
  ],
])("%s", (_name, event, settings, state, expected) => {
  expect(deriveAnnouncement(event, settings, state)).toEqual(expected);
});
