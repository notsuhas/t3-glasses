import { AppError } from "@repo/core/errors";

import type { IT3Timers } from "../connection/socket.ts";
import { assertNever } from "../never.ts";
import { FRAME, TIMING, type TRpcTag } from "./constants.ts";
import { decodeExit, type TRpcOutcome } from "./exit.ts";
import {
  encodeClientFrame,
  parseServerFrames,
  type TClientFrame,
  type TServerFrame,
} from "./frames.ts";

export type TStreamEnd = TRpcOutcome | { kind: "lost" };

export interface IStreamHandlers {
  onValues: (values: readonly unknown[]) => void;
  onEnd: (end: TStreamEnd) => void;
}

export interface IRpcSession {
  request: (tag: TRpcTag, payload: unknown) => Promise<TRpcOutcome>;
  stream: (tag: TRpcTag, payload: unknown, handlers: IStreamHandlers) => () => void;
  receive: (text: string) => void;
  close: () => void;
}

interface ISessionOptions {
  send: (text: string) => void;
  timers: IT3Timers;
  // Called when the server stops answering pings.
  onDead: () => void;
}

interface IUnaryPending {
  kind: "unary";
  resolve: (outcome: TRpcOutcome) => void;
  reject: (error: AppError) => void;
  cancel: () => void;
}

type TPending = IUnaryPending | { kind: "stream"; handlers: IStreamHandlers };

export function createRpcSession(options: ISessionOptions): IRpcSession {
  const { send, timers, onDead } = options;

  const pending = new Map<string, TPending>();

  let nextId = 0;
  let heardSincePing = true;
  let closed = false;

  const write = (frame: TClientFrame) => {
    if (!closed) send(encodeClientFrame(frame));
  };

  const start = (tag: TRpcTag, payload: unknown, entry: TPending) => {
    nextId += 1;

    const id = String(nextId);

    pending.set(id, entry);
    write({ _tag: FRAME.request, id, tag, payload, headers: [] });

    return id;
  };

  const interrupt = (id: string) => {
    if (!pending.delete(id)) return;

    write({ _tag: FRAME.interrupt, requestId: id });
  };

  const handle = (frame: TServerFrame) => {
    switch (frame._tag) {
      case FRAME.chunk:
        return handleChunk(frame.requestId, frame.values);
      case FRAME.exit:
        return settle(frame.requestId, decodeExit(frame.exit));
      case FRAME.defect:
        return failAll();
      case FRAME.pong:
        return;
      default:
        return assertNever(frame);
    }
  };

  const handleChunk = (id: string, values: readonly unknown[]) => {
    const entry = pending.get(id);

    if (entry?.kind !== "stream") return;

    entry.handlers.onValues(values);
    write({ _tag: FRAME.ack, requestId: id });
  };

  const settle = (id: string, outcome: TRpcOutcome) => {
    const entry = pending.get(id);

    pending.delete(id);

    if (entry?.kind === "unary") {
      entry.cancel();
      entry.resolve(outcome);
    }

    if (entry?.kind === "stream") entry.handlers.onEnd(outcome);
  };

  const failAll = () => {
    const entries = [...pending.values()];

    pending.clear();

    for (const entry of entries) {
      if (entry.kind === "stream") {
        entry.handlers.onEnd({ kind: "lost" });

        continue;
      }

      entry.cancel();
      entry.reject(new AppError("t3_unreachable", "T3 connection lost"));
    }
  };

  const ping = () => {
    if (closed) return;

    if (!heardSincePing) return onDead();

    heardSincePing = false;
    write({ _tag: FRAME.ping });
    timers.schedule(ping, TIMING.pingIntervalMs);
  };

  timers.schedule(ping, TIMING.pingIntervalMs);

  return {
    request: (tag, payload) =>
      new Promise<TRpcOutcome>((resolve, reject) => {
        if (closed) return reject(new AppError("t3_unreachable", "T3 connection closed"));

        const entry: IUnaryPending = { kind: "unary", resolve, reject, cancel: () => {} };
        const id = start(tag, payload, entry);

        entry.cancel = timers.schedule(() => {
          interrupt(id);
          reject(new AppError("t3_unreachable", `T3 did not answer ${tag}`));
        }, TIMING.requestTimeoutMs);
      }),
    stream: (tag, payload, handlers) => {
      if (closed) {
        handlers.onEnd({ kind: "lost" });

        return () => {};
      }

      const id = start(tag, payload, { kind: "stream", handlers });

      return () => interrupt(id);
    },
    receive: (text) => {
      heardSincePing = true;

      for (const frame of parseServerFrames(text)) handle(frame);
    },
    close: () => {
      failAll();
      closed = true;
    },
  };
}
