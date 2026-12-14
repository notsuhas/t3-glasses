import { expect, test } from "bun:test";

import { deriveThreadQuery } from "../index.ts";

test.each([
  [
    "Find the thread where I was talking about flaky login tests.",
    "flaky login tests",
    "flaky login",
  ],
  [
    "Hey Jarvis, could you go back to the Android camera thread please?",
    "android camera",
    "android",
  ],
  ["Find the thread", "", undefined],
  ["release/v2", "release/v2", undefined],
  ["  Écran   Écran  ", "écran", undefined],
])("search query for %s", (transcript, query, retryQuery) => {
  expect(deriveThreadQuery(transcript, "Jarvis")).toEqual({
    query,
    ...(retryQuery ? { retryQuery } : {}),
  });
});
