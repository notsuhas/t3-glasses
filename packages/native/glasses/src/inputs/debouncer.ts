import { CAPTURE_DOUBLE_PRESS_WINDOW_MS, type IPressState, reducePress } from "./debounce.ts";
import type { TCapturePress } from "./types.ts";

type TCancel = () => void;

interface IPressDebouncerOptions {
  onPress: (press: TCapturePress) => void;
  schedule: (delayMs: number, run: () => void) => TCancel;
  windowMs?: number;
}

export interface IPressDebouncer {
  press: (press: TCapturePress, timestampMs: number) => void;
  dispose: () => void;
}

// Timer wakes carry their due time, so the debouncer never reads a clock.
export function createPressDebouncer(options: IPressDebouncerOptions): IPressDebouncer {
  const windowMs = options.windowMs ?? CAPTURE_DOUBLE_PRESS_WINDOW_MS;

  let state: IPressState = {};
  let cancel: TCancel | undefined;

  const apply = (step: ReturnType<typeof reducePress>, now: number) => {
    state = step.state;
    cancel?.();
    cancel = undefined;

    for (const press of step.emit) options.onPress(press);

    const { wakeAt } = step;

    if (wakeAt === undefined) return;

    cancel = options.schedule(Math.max(0, wakeAt - now), () => {
      apply(reducePress(state, { kind: "timeout", at: wakeAt }, windowMs), wakeAt);
    });
  };

  return {
    press: (press, timestampMs) => {
      apply(reducePress(state, { kind: "press", press, at: timestampMs }, windowMs), timestampMs);
    },
    dispose: () => {
      cancel?.();
      cancel = undefined;
      state = {};
    },
  };
}
