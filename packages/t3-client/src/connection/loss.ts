import { AppError } from "@repo/core/errors";

import { HTTP_STATUS } from "../protocol/constants.ts";
import type { ISocketClose } from "../transport/socket.ts";

type TLossAction = "mismatch" | "retry" | "probe";

// A socket that never opened may be a refused upgrade, so it gets probed before retrying.
export function lossAction(info: ISocketClose, opened: boolean): TLossAction {
  if (info.status === HTTP_STATUS.upgradeRequired) return "mismatch";

  return opened ? "retry" : "probe";
}

export function mismatchError(): AppError {
  return new AppError("t3_protocol_mismatch", "This T3 server needs a newer app version");
}

export function isFatal(error: unknown): error is AppError {
  return (
    error instanceof AppError &&
    (error.code === "t3_unauthorized" || error.code === "t3_protocol_mismatch")
  );
}
