import { z } from "zod";

import type { TExit, TFailureCause } from "./frames.ts";

const taggedError = z.looseObject({ _tag: z.string() });

export type TRpcFailure =
  | { kind: "fail"; tag: string; error: Record<string, unknown> }
  | { kind: "die" }
  | { kind: "interrupt" };

export type TRpcOutcome =
  | { kind: "success"; value: unknown }
  | { kind: "failure"; failure: TRpcFailure };

export function decodeExit(exit: TExit): TRpcOutcome {
  if (exit._tag === "Success") return { kind: "success", value: exit.value };

  return { kind: "failure", failure: pickFailure(exit.cause) };
}

// A failure beats a defect, which beats an interruption, like Effect's Cause.squash.
function pickFailure(causes: readonly TFailureCause[]): TRpcFailure {
  for (const cause of causes) {
    if (cause._tag !== "Fail" || !("error" in cause)) continue;

    const parsed = taggedError.safeParse(cause.error);

    return parsed.success
      ? { kind: "fail", tag: parsed.data._tag, error: parsed.data }
      : { kind: "fail", tag: "unknown", error: {} };
  }

  if (causes.some((cause) => cause._tag === "Die")) return { kind: "die" };

  return { kind: "interrupt" };
}
