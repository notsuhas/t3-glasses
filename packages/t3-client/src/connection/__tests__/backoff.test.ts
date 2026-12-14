import { expect, test } from "bun:test";

import { reconnectDelayMs } from "../backoff.ts";
import { lossAction } from "../loss.ts";

test.each([
  [0, 500],
  [1, 750],
  [4, 2531.25],
  [10, 5000],
])("attempt %i waits %d ms", (attempt, delay) => {
  expect(reconnectDelayMs(attempt)).toBe(delay);
});

test.each([
  [{ status: 426 }, true, "mismatch"],
  [{ status: 426 }, false, "mismatch"],
  [{}, true, "retry"],
  [{ code: 1006 }, false, "probe"],
] as const)("losing %j (opened %s) means %s", (info, opened, action) => {
  expect(lossAction(info, opened)).toBe(action);
});
