import { TIMING } from "../protocol/constants.ts";

export function reconnectDelayMs(attempt: number): number {
  return Math.min(TIMING.backoffBaseMs * TIMING.backoffFactor ** attempt, TIMING.backoffMaxMs);
}
