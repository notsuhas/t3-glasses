import type { TFetch } from "../connection/socket.ts";
import type { TRpcTag } from "../protocol/constants.ts";
import type { TRpcOutcome } from "../protocol/exit.ts";

export interface IRpcContext {
  call: (tag: TRpcTag, payload: unknown) => Promise<TRpcOutcome>;
  createId: () => string;
  baseUrl: string;
  fetch: TFetch;
}
