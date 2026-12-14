import { expect, test } from "bun:test";

import { deriveLookIntent } from "../index.ts";

test.each<
  [
    string,
    Parameters<typeof deriveLookIntent>[1],
    Parameters<typeof deriveLookIntent>[2],
    ReturnType<typeof deriveLookIntent>,
  ]
>([
  [
    "Hey Jarvis, could you look at this?",
    { assistantName: "Jarvis", lookStrictness: "explicit" },
    "voice",
    "look",
  ],
  [
    "What am I looking at?",
    { assistantName: "Jarvis", lookStrictness: "explicit" },
    "voice",
    "look",
  ],
  ["What’s this?", { assistantName: "Jarvis", lookStrictness: "explicit" }, "voice", "none"],
  ["What’s this?", { assistantName: "Jarvis", lookStrictness: "deictic" }, "voice", "look"],
  ["fix this bug", { assistantName: "Jarvis", lookStrictness: "explicit" }, "voice", "none"],
  ["fix this bug", { assistantName: "Jarvis", lookStrictness: "deictic" }, "voice", "warm"],
  [
    "take a look at the repo",
    { assistantName: "Jarvis", lookStrictness: "explicit" },
    "voice",
    "none",
  ],
  ["look at this bug", { assistantName: "Jarvis", lookStrictness: "deictic" }, "voice", "warm"],
  ["don't look at this", { assistantName: "Jarvis", lookStrictness: "explicit" }, "voice", "none"],
  [
    "look at this later",
    { assistantName: "Jarvis", lookStrictness: "explicit" },
    "capture-double-press",
    "none",
  ],
  [
    "",
    { assistantName: "Jarvis", lookStrictness: "explicit", captureButton: true },
    "capture-double-press",
    "look",
  ],
  ["", { assistantName: "Jarvis", lookStrictness: "explicit" }, "look", "look"],
])("%s with %j via %s yields %s", (text, settings, trigger, expected) => {
  expect(deriveLookIntent(text, settings, trigger)).toBe(expected);
});
