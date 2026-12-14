import { expect, test } from "bun:test";

import { DEFAULT_SETTINGS } from "@repo/core/settings";

import { activate, profileSlots } from "../slots.ts";

test("profiles reset slot defaults, preserve shared data and never grant full access", () => {
  const saved = { id: "deep", name: "Deep", ...profileSlots(DEFAULT_SETTINGS) };

  const current = {
    ...DEFAULT_SETTINGS,
    developer: { debugLog: true },
    speech: { ...DEFAULT_SETTINGS.speech, stt: "whisper" },
    profiles: { saved: [saved], activeId: null },
  };

  saved.permissions = { ...saved.permissions, dangerousMode: true };

  expect(activate(current, saved)).toEqual({
    ...current,
    speech: DEFAULT_SETTINGS.speech,
    profiles: { ...current.profiles, activeId: saved.id },
  });
});
