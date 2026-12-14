import type { AppError } from "@repo/core/errors";

import type { IRpcSession } from "../protocol/session.ts";
import type { IT3Timers, TFetch, TSocketFactory } from "../transport/socket.ts";
import type { IWaiters } from "./waiters.ts";

export type TConnectionState =
  | { kind: "idle" }
  | { kind: "connecting"; attempt: number }
  | { kind: "connected" }
  | { kind: "waiting"; attempt: number; delayMs: number }
  | { kind: "failed"; error: AppError }
  | { kind: "closed" };

export interface IConnectionOptions {
  baseUrl: string;
  token: string;
  socket: TSocketFactory;
  fetch: TFetch;
  timers: IT3Timers;
}

export interface IConnectionHooks {
  onSession: (session: IRpcSession) => void;
  onState: (state: TConnectionState) => void;
}

// Mutable state shared by the lifecycle steps; `generation` retires stale sockets.
export interface IConnectionRuntime {
  options: IConnectionOptions;
  hooks: IConnectionHooks;
  waiters: IWaiters;
  state: TConnectionState;
  session: IRpcSession | undefined;
  closeSocket: () => void;
  generation: number;
}
