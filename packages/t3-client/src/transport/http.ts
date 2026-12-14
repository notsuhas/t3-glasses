import { AppError } from "@repo/core/errors";

import { HTTP_STATUS } from "../protocol/constants.ts";
import type { IHttpRequest, IHttpResponse, TFetch } from "./socket.ts";

const OK_MIN = 200;

const OK_MAX = 299;

export async function sendHttp(
  fetch: TFetch,
  url: string,
  init: IHttpRequest,
): Promise<IHttpResponse> {
  try {
    return await fetch(url, init);
  } catch (cause) {
    throw new AppError("t3_unreachable", `T3 did not answer ${init.method}`, { cause });
  }
}

export function isOk(response: IHttpResponse): boolean {
  return response.status >= OK_MIN && response.status <= OK_MAX;
}

export function errorForStatus(status: number, what: string): AppError {
  if (status === HTTP_STATUS.unauthorized || status === HTTP_STATUS.forbidden)
    return new AppError("t3_unauthorized", `T3 refused ${what} (${status})`);

  if (status === HTTP_STATUS.upgradeRequired)
    return new AppError("t3_protocol_mismatch", `T3 needs a newer protocol for ${what}`);

  return new AppError("t3_rejected", `T3 refused ${what} (${status})`);
}

export function bearer(token: string): Record<string, string> {
  return { authorization: `Bearer ${token}` };
}
