import { expect, test } from "bun:test";

import { DEFAULT_SETTINGS } from "../../settings/index.ts";
import { deriveSessionNeed } from "../index.ts";

test.each<
  [
    string,
    Parameters<typeof deriveSessionNeed>[0],
    Parameters<typeof deriveSessionNeed>[1],
    boolean,
  ]
>([
  ["nothing needs DAT", DEFAULT_SETTINGS, {}, false],
  ["a look is active", DEFAULT_SETTINGS, { lookInProgress: true }, true],
  ["glasses speech is active", DEFAULT_SETTINGS, { glassesSpeechActive: true }, true],
  ["vision stream is active", DEFAULT_SETTINGS, { streamActive: true }, true],
  [
    "touchpad enabled",
    { ...DEFAULT_SETTINGS, triggers: { ...DEFAULT_SETTINGS.triggers, touchpadDoubleTap: true } },
    {},
    true,
  ],
  ["always open", { ...DEFAULT_SETTINGS, glasses: { sessionBehavior: "always" } }, {}, true],
])("%s", (_name, settings, state, expected) => {
  expect(deriveSessionNeed(settings, state)).toBe(expected);
});
