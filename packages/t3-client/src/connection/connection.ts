import { AppError } from "@repo/core/errors";

import type { IRpcSession } from "../protocol/session.ts";
import { connect, dropSession, setState } from "./lifecycle.ts";
import type { IConnectionHooks, IConnectionOptions, IConnectionRuntime } from "./state.ts";
import { createWaiters } from "./waiters.ts";

export interface IConnection {
  ready: () => Promise<IRpcSession>;
  stop: () => void;
}

export function createConnection(
  options: IConnectionOptions,
  hooks: IConnectionHooks,
): IConnection {
  const runtime: IConnectionRuntime = {
    options,
    hooks,
    waiters: createWaiters(options.timers),
    state: { kind: "idle" },
    session: undefined,
    closeSocket: () => {},
    generation: 0,
  };

  return {
    ready: () => ready(runtime),
    stop: () => stop(runtime),
  };
}

function ready(runtime: IConnectionRuntime): Promise<IRpcSession> {
  const { session, state } = runtime;

  if (session && state.kind === "connected") return Promise.resolve(session);

  if (state.kind === "failed") return Promise.reject(state.error);

  if (state.kind === "closed") return Promise.reject(stoppedError());

  const waiting = runtime.waiters.wait();

  if (state.kind === "idle") void connect(runtime, 0);

  return waiting;
}

function stop(runtime: IConnectionRuntime): void {
  runtime.generation += 1;
  setState(runtime, { kind: "closed" });
  dropSession(runtime);
  runtime.closeSocket();
  runtime.waiters.reject(stoppedError());
}

function stoppedError(): AppError {
  return new AppError("t3_unreachable", "T3 client stopped");
}
