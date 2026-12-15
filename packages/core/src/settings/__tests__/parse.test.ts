import { expect, test } from "bun:test";

import { AppError } from "../../errors/index.ts";
import { DEFAULT_SETTINGS, parseSettings } from "../index.ts";

test("partial settings get safe defaults and preserve ordered T3 addresses", () => {
  const addresses = ["https://first.example:3773", "http://localhost:3773"];

  const result = parseSettings({
    assistant: { globalInstructions: "{{ assistant_name }} via {{device}}" },
    connection: { activeServerId: "t3", servers: [{ id: "t3", name: "T3", addresses }] },
  });

  expect(result).toEqual({
    ...DEFAULT_SETTINGS,
    assistant: {
      ...DEFAULT_SETTINGS.assistant,
      globalInstructions: "{{ assistant_name }} via {{device}}",
    },
    connection: {
      ...DEFAULT_SETTINGS.connection,
      activeServerId: "t3",
      servers: [{ id: "t3", name: "T3", addresses, scopes: [], tokenExpiresAtMs: null }],
    },
  });
});

test.each([
  ["unknown variable", { assistant: { globalInstructions: "Hi {{unknown}}" } }],
  ["unclosed variable", { assistant: { globalInstructions: "{{assistant_name" } }],
  [
    "wrong protocol",
    { connection: { servers: [{ id: "a", name: "A", addresses: ["file:///tmp/t3"] }] } },
  ],
  [
    "embedded credentials",
    { connection: { servers: [{ id: "a", name: "A", addresses: ["https://name:key@a.test"] }] } },
  ],
  ["missing profile", { profiles: { activeId: "missing" } }],
  ["unsupported normal mode", { permissions: { launchMode: "full-access" } }],
  ["invalid idle gap", { threads: { idleGapMinutes: 0 } }],
])("returns a sanitized settings error for %s", (_label, input) => {
  const result = parseSettings(input);

  expect(result).toBeInstanceOf(AppError);
  expect(result).toMatchObject({ code: "settings_invalid", message: "Check your settings." });
});
