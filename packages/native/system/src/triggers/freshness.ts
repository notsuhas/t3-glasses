import type { ISystemTrigger, TTriggerKind } from "./types.ts";

// Talk, look and cancel survive a cold launch; stop only matters while something is speaking.
const MAX_AGE_MS: Record<TTriggerKind, number> = {
  talk: 60_000,
  look: 60_000,
  stop: 5000,
  cancel: 60_000,
};

export function isTriggerFresh(trigger: ISystemTrigger, nowMs: number) {
  return nowMs - trigger.atMs <= MAX_AGE_MS[trigger.kind];
}
