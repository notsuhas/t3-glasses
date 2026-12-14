import { AppError } from "@repo/core/errors";

export function assertNever(value: never): never {
  throw new AppError("t3_protocol_mismatch", `Unhandled case ${JSON.stringify(value)}`);
}
