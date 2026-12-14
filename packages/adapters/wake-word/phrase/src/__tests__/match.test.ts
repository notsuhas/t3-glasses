import { expect, test } from "bun:test";

import { matchesPhrase } from "../match.ts";

test.each([
  ["HEY, Jarvis! open this", "hey jarvis", 0, true],
  ["please hey jarvis listen", "hey jarvis", 0, true],
  ["hey jarviss", "hey jarvis", 0, false],
  ["hey jarviss", "hey jarvis", 0.5, true],
  ["hey marcus", "hey jarvis", 1, false],
  ["hey jarvison", "hey jarvis", 0, false],
  ["hey", "hey jarvis", 1, false],
  ["", "", 1, false],
])("matches %s against %s at %f", (text, phrase, sensitivity, expected) => {
  expect(matchesPhrase(text, phrase, sensitivity)).toBe(expected);
});
