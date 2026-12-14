import { describe, expect, test } from "bun:test";

import { type IPressState, type TPressInput, reducePress } from "../debounce.ts";
import { createPressDebouncer } from "../debouncer.ts";
import type { TCapturePress } from "../types.ts";

const WINDOW = 400;

describe("reducePress", () => {
  test.each<[string, IPressState, TPressInput, ReturnType<typeof reducePress>]>([
    [
      "holds a short press",
      {},
      { kind: "press", press: "shortPress", at: 1000 },
      { state: { pendingSince: 1000 }, emit: [], wakeAt: 1400 },
    ],
    [
      "double press swallows the pending short",
      { pendingSince: 1000 },
      { kind: "press", press: "doublePress", at: 1200 },
      { state: {}, emit: ["doublePress"] },
    ],
    [
      "timeout releases the short press",
      { pendingSince: 1000 },
      { kind: "timeout", at: 1400 },
      { state: {}, emit: ["shortPress"] },
    ],
    [
      "early timeout waits again",
      { pendingSince: 1000 },
      { kind: "timeout", at: 1100 },
      { state: { pendingSince: 1000 }, emit: [], wakeAt: 1400 },
    ],
    [
      "second short flushes the first",
      { pendingSince: 1000 },
      { kind: "press", press: "shortPress", at: 1500 },
      { state: { pendingSince: 1500 }, emit: ["shortPress"], wakeAt: 1900 },
    ],
    [
      "hold flushes a pending short",
      { pendingSince: 1000 },
      { kind: "press", press: "hold", at: 1300 },
      { state: {}, emit: ["shortPress", "hold"] },
    ],
    ["idle timeout is a no-op", {}, { kind: "timeout", at: 5000 }, { state: {}, emit: [] }],
  ])("%s", (_name, state, input, expected) => {
    expect(reducePress(state, input, WINDOW)).toEqual(expected);
  });
});

describe("createPressDebouncer", () => {
  const setup = () => {
    const pressed: TCapturePress[] = [];
    const timers: { delay: number; run: () => void }[] = [];

    const debouncer = createPressDebouncer({
      windowMs: WINDOW,
      onPress: (press) => pressed.push(press),
      schedule: (delay, run) => {
        const timer = { delay, run };

        timers.push(timer);

        return () => timers.splice(timers.indexOf(timer), 1);
      },
    });

    return { debouncer, pressed, timers };
  };

  test("a double press reports only doublePress", () => {
    const { debouncer, pressed, timers } = setup();

    debouncer.press("shortPress", 0);
    debouncer.press("doublePress", 250);

    expect(pressed).toEqual(["doublePress"]);
    expect(timers).toHaveLength(0);
  });

  test("a lone short press fires when its timer runs", () => {
    const { debouncer, pressed, timers } = setup();

    debouncer.press("shortPress", 0);

    expect(timers[0]?.delay).toBe(WINDOW);

    timers[0]?.run();

    expect(pressed).toEqual(["shortPress"]);
  });
});
