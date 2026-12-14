import { AppError } from "@repo/core/errors";

import type { IT3Timers } from "../transport/socket.ts";
import { FRAME, TIMING, type TRpcTag } from "./constants.ts";
import { dispatchServerFrame } from "./dispatch.ts";
import type { TRpcOutcome } from "./exit.ts";
import { encodeClientFrame, parseServerFrames } from "./frames.ts";
import { startHeartbeat } from "./heartbeat.ts";
import {
  createPendingCalls,
  failAllCalls,
  interruptCall,
  type IPendingCalls,
  type IStreamHandlers,
  type IUnaryPending,
  startCall,
} from "./pending-calls.ts";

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

export function createRpcSession(options: ISessionOptions): IRpcSession {
  const { send, timers, onDead } = options;

  let closed = false;

  const calls = createPendingCalls((frame) => {
    if (!closed) send(encodeClientFrame(frame));
  });

  const heartbeat = startHeartbeat({
    timers,
    ping: () => calls.write({ _tag: FRAME.ping }),
    isClosed: () => closed,
    onDead,
  });

  return {
    request: (tag, payload) =>
      closed ? Promise.reject(closedError()) : request(calls, timers, tag, payload),
    stream: (tag, payload, handlers) =>
      closed ? endLost(handlers) : stream(calls, tag, payload, handlers),
    receive: (text) => {
      heartbeat.heard();

      for (const frame of parseServerFrames(text)) dispatchServerFrame(calls, frame);
    },
    close: () => {
      failAllCalls(calls);
      closed = true;
    },
  };
}

function request(
  calls: IPendingCalls,
  timers: IT3Timers,
  tag: TRpcTag,
  payload: unknown,
): Promise<TRpcOutcome> {
  return new Promise<TRpcOutcome>((resolve, reject) => {
    const entry: IUnaryPending = { kind: "unary", resolve, reject, cancel: () => {} };
    const id = startCall(calls, tag, payload, entry);

    entry.cancel = timers.schedule(() => {
      interruptCall(calls, id);
      reject(new AppError("t3_unreachable", `T3 did not answer ${tag}`));
    }, TIMING.requestTimeoutMs);
  });
}

function stream(
  calls: IPendingCalls,
  tag: TRpcTag,
  payload: unknown,
  handlers: IStreamHandlers,
): () => void {
  const id = startCall(calls, tag, payload, { kind: "stream", handlers });

  return () => interruptCall(calls, id);
}

function endLost(handlers: IStreamHandlers): () => void {
  handlers.onEnd({ kind: "lost" });

  return () => {};
}

function closedError(): AppError {
  return new AppError("t3_unreachable", "T3 connection closed");
}
