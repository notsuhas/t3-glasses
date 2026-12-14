import { AppError } from "@repo/core/errors";

import { HTTP_STATUS, TIMING } from "../protocol/constants.ts";
import { createRpcSession, type IRpcSession } from "../protocol/session.ts";
import { reconnectDelayMs } from "./backoff.ts";
import type { ISocketClose, IT3Timers, TFetch, TSocketFactory } from "./socket.ts";
import { mintTicket, protocolMismatched } from "./ticket.ts";
import { socketUrl } from "./urls.ts";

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

interface IConnectionHooks {
  onSession: (session: IRpcSession) => void;
  onState: (state: TConnectionState) => void;
}

export interface IConnection {
  ready: () => Promise<IRpcSession>;
  stop: () => void;
}

interface IWaiter {
  resolve: (session: IRpcSession) => void;
  reject: (error: AppError) => void;
}

export function createConnection(
  options: IConnectionOptions,
  hooks: IConnectionHooks,
): IConnection {
  const { baseUrl, token, socket, fetch, timers } = options;

  let state: TConnectionState = { kind: "idle" };
  let session: IRpcSession | undefined;
  let closeSocket = () => {};
  let generation = 0;
  let waiters: IWaiter[] = [];

  const setState = (next: TConnectionState) => {
    state = next;
    hooks.onState(next);
  };

  const fail = (error: AppError) => {
    setState({ kind: "failed", error });
    flush((waiter) => waiter.reject(error));
  };

  const flush = (settle: (waiter: IWaiter) => void) => {
    const settled = waiters;

    waiters = [];
    settled.forEach(settle);
  };

  const retry = (attempt: number) => {
    const delayMs = reconnectDelayMs(attempt);

    setState({ kind: "waiting", attempt, delayMs });

    timers.schedule(() => {
      if (state.kind === "waiting") void connect(attempt + 1);
    }, delayMs);
  };

  const lost = (current: number, opened: boolean, info: ISocketClose, attempt: number) => {
    if (current !== generation || state.kind === "closed") return;

    generation += 1;
    session?.close();
    session = undefined;

    if (info.status === HTTP_STATUS.upgradeRequired) return fail(mismatch());

    if (opened) return retry(0);

    void protocolMismatched(baseUrl, fetch).then((mismatched) => {
      if (state.kind === "closed") return;

      if (mismatched) fail(mismatch());
      else retry(attempt);
    });
  };

  const open = (ticket: string, attempt: number) => {
    const current = generation;

    let opened = false;

    const handle = socket(socketUrl(baseUrl, ticket), {
      onOpen: () => {
        if (current !== generation) return;

        opened = true;

        const next = createRpcSession({
          send: (text) => handle.send(text),
          timers,
          onDead: () => {
            handle.close();
            lost(current, true, {}, 0);
          },
        });

        session = next;
        setState({ kind: "connected" });
        hooks.onSession(next);
        flush((waiter) => waiter.resolve(next));
      },
      onMessage: (data) => {
        if (current === generation) session?.receive(data);
      },
      onClose: (info) => lost(current, opened, info, attempt),
    });

    closeSocket = () => handle.close();
  };

  const connect = async (attempt: number) => {
    setState({ kind: "connecting", attempt });

    try {
      const ticket = await mintTicket({ baseUrl, token, fetch });

      if (state.kind === "connecting") open(ticket, attempt);
    } catch (error) {
      if (state.kind !== "connecting") return;

      if (isFatal(error)) fail(error);
      else retry(attempt);
    }
  };

  return {
    ready: () => {
      if (session && state.kind === "connected") return Promise.resolve(session);

      if (state.kind === "failed") return Promise.reject(state.error);

      if (state.kind === "closed")
        return Promise.reject(new AppError("t3_unreachable", "T3 client stopped"));

      // Reconnects keep going in the background; only this caller gives up.
      const waiting = new Promise<IRpcSession>((resolve, reject) => {
        const waiter = { resolve, reject };

        waiters.push(waiter);

        timers.schedule(() => {
          if (!waiters.includes(waiter)) return;

          waiters = waiters.filter((other) => other !== waiter);
          reject(new AppError("t3_unreachable", "T3 is not connected"));
        }, TIMING.requestTimeoutMs);
      });

      if (state.kind === "idle") void connect(0);

      return waiting;
    },
    stop: () => {
      generation += 1;
      setState({ kind: "closed" });
      session?.close();
      session = undefined;
      closeSocket();
      flush((waiter) => waiter.reject(new AppError("t3_unreachable", "T3 client stopped")));
    },
  };
}

function mismatch(): AppError {
  return new AppError("t3_protocol_mismatch", "T3 needs a newer Jarvis");
}

function isFatal(error: unknown): error is AppError {
  return (
    error instanceof AppError &&
    (error.code === "t3_unauthorized" || error.code === "t3_protocol_mismatch")
  );
}
