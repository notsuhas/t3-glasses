import type { TCapturePress } from "./types.ts";

// DAT emits SHORT_PRESS before DOUBLE_PRESS for one double press; hold the short one this long.
export const CAPTURE_DOUBLE_PRESS_WINDOW_MS = 450;

export interface IPressState {
  pendingSince?: number;
}

export type TPressInput =
  | { kind: "press"; press: TCapturePress; at: number }
  | { kind: "timeout"; at: number };

interface IPressStep {
  state: IPressState;
  emit: TCapturePress[];
  wakeAt?: number;
}

function flushed(state: IPressState): TCapturePress[] {
  return state.pendingSince === undefined ? [] : ["shortPress"];
}

export function reducePress(state: IPressState, input: TPressInput, windowMs: number): IPressStep {
  if (input.kind === "timeout") {
    if (state.pendingSince === undefined) return { state, emit: [] };

    const due = state.pendingSince + windowMs;

    if (input.at < due) return { state, emit: [], wakeAt: due };

    return { state: {}, emit: ["shortPress"] };
  }

  switch (input.press) {
    case "shortPress":
      return {
        state: { pendingSince: input.at },
        emit: flushed(state),
        wakeAt: input.at + windowMs,
      };
    case "doublePress":
      return { state: {}, emit: ["doublePress"] };
    case "hold":
      return { state: {}, emit: [...flushed(state), "hold"] };
    default: {
      const unreachable: never = input.press;

      return unreachable;
    }
  }
}
