import type { z } from "zod";

import { AppError } from "@repo/core/errors";

import { assertNever } from "../never.ts";
import type { TRpcFailure, TRpcOutcome } from "../protocol/exit.ts";

const AUTHORIZATION_ERROR = "EnvironmentAuthorizationError";

const DISPATCH_ERROR = "OrchestrationV2DispatchCommandError";

// T3 wraps OrchestratorProviderSelectionBusyError; its tag or message survives in the cause.
const BUSY_PATTERN = /ProviderSelectionBusy|has an active turn/iu;

export function unwrap<T extends z.ZodType>(
  outcome: TRpcOutcome,
  schema: T,
  what: string,
): z.infer<T> {
  if (outcome.kind === "failure") throw failureError(outcome.failure, what);

  const parsed = schema.safeParse(outcome.value);

  if (!parsed.success)
    throw new AppError("t3_protocol_mismatch", `T3 sent an unreadable ${what} result`);

  return parsed.data;
}

export function failureError(failure: TRpcFailure, what: string): AppError {
  switch (failure.kind) {
    case "fail":
      return failure.tag === AUTHORIZATION_ERROR
        ? new AppError("t3_unauthorized", `T3 token lacks access for ${what}`)
        : new AppError("t3_rejected", `T3 rejected ${what}: ${failure.tag}`);
    case "die":
      return new AppError("t3_rejected", `T3 crashed on ${what}`);
    case "interrupt":
      return new AppError("t3_unreachable", `T3 interrupted ${what}`);
    default:
      return assertNever(failure);
  }
}

export function isSelectionBusy(outcome: TRpcOutcome): boolean {
  if (outcome.kind !== "failure" || outcome.failure.kind !== "fail") return false;

  return (
    outcome.failure.tag === DISPATCH_ERROR &&
    BUSY_PATTERN.test(JSON.stringify(outcome.failure.error))
  );
}
