import { describe, expect, test } from "bun:test";

import { isTriggerFresh } from "../freshness.ts";
import type { TTriggerKind } from "../types.ts";

describe("isTriggerFresh", () => {
  test.each<[TTriggerKind, number, boolean]>([
    ["talk", 60_000, true],
    ["talk", 60_001, false],
    ["look", 30_000, true],
    ["stop", 5000, true],
    ["stop", 5001, false],
    ["cancel", 59_000, true],
    ["cancel", 61_000, false],
    ["talk", -1000, true],
  ])("%s after %pms is fresh: %p", (kind, ageMs, fresh) => {
    expect(isTriggerFresh({ kind, atMs: 100_000 }, 100_000 + ageMs)).toBe(fresh);
  });
});
