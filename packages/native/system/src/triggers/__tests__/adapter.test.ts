import { describe, expect, test } from "bun:test";

import type { ITriggerAdapter } from "@repo/core/slots";

import { createSystemTriggerAdapter, type ITriggerNative } from "../adapter.ts";
import type { ISystemTrigger } from "../types.ts";

function fakeNative(pending: ISystemTrigger[]) {
  let listener: ((trigger: ISystemTrigger) => void) | undefined;
  let removed = 0;

  const native: ITriggerNative = {
    addListener: (_event, next) => {
      listener = next;

      return { remove: () => (removed += 1) };
    },
    drainTriggers: () => Promise.resolve(pending),
  };

  return { native, emit: (trigger: ISystemTrigger) => listener?.(trigger), removed: () => removed };
}

describe("createSystemTriggerAdapter", () => {
  test("yields queued then live triggers, drops stale ones, and unsubscribes on abort", async () => {
    const fake = fakeNative([
      { kind: "talk", atMs: 1000 },
      { kind: "stop", atMs: 0 },
    ]);

    const adapter: ITriggerAdapter = createSystemTriggerAdapter({
      native: fake.native,
      now: () => 10_000,
    });

    const controller = new AbortController();
    const kinds: string[] = [];

    for await (const event of adapter.events(controller.signal)) {
      kinds.push(`${event.source}:${event.kind}`);

      if (kinds.length === 1) fake.emit({ kind: "cancel", atMs: 9000 });
      else controller.abort();
    }

    expect(kinds).toEqual(["action-button:talk", "action-button:cancel"]);
    expect(fake.removed()).toBe(1);
  });

  test("ends at once when the signal is already aborted", async () => {
    const adapter = createSystemTriggerAdapter({ native: fakeNative([]).native, now: () => 0 });
    const events = adapter.events(AbortSignal.abort());

    expect(await events.next()).toEqual({ done: true, value: undefined });
  });
});
