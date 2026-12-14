import type { TErrorCode } from "./codes.ts";

export class AppError extends Error {
  readonly code: TErrorCode;

  constructor(code: TErrorCode, message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "AppError";
    this.code = code;
  }
}
