import { expect, test } from "bun:test";

import { stripAddress } from "../index.ts";

test.each([
  ["Hey Jarvis, could you look at this?", "Jarvis", "look at this?"],
  ["jarvis please open the thread", "Jarvis", "open the thread"],
  ["Hey Friday, look", "Friday", "look"],
  ["Hey Jarvis, look", "Friday", "Hey Jarvis, look"],
  ["Hey C.3PO, look", "C.3PO", "look"],
  ["Could you check the logs?", "", "check the logs?"],
  ["  What’s this?", "Jarvis", "What's this?"],
])("%s addressed to %s becomes %s", (transcript, name, expected) => {
  expect(stripAddress(transcript, name)).toBe(expected);
});
