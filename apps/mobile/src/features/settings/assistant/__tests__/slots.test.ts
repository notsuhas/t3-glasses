import { expect, test } from "bun:test";

import { activate, profileSlots } from "../slots.ts";

test("unconfigured profile slots revert to defaults without losing shared settings", () => {
  const current = {
    provider: "Codex",
    engine: "Whisper on-device",
    mic: "Phone",
    debug: true,
    instructions: "Keep answers short.",
  };

  const deep = { provider: "Claude Code", model: "Opus" };

  expect(profileSlots(current)).toEqual({
    provider: "Codex",
    engine: "Whisper on-device",
    mic: "Phone",
  });

  expect(activate(current, deep)).toEqual({
    ...deep,
    debug: true,
    instructions: current.instructions,
  });
});
