import { AppError } from "@repo/core/errors";

import { FRAME, type TRpcTag } from "./constants.ts";
import type { TRpcOutcome } from "./exit.ts";
import type { TClientFrame } from "./frames.ts";

export type TStreamEnd = TRpcOutcome | { kind: "lost" };

export interface IStreamHandlers {
  onValues: (values: readonly unknown[]) => void;
  onEnd: (end: TStreamEnd) => void;
}

export interface IUnaryPending {
  kind: "unary";
  resolve: (outcome: TRpcOutcome) => void;
  reject: (error: AppError) => void;
  cancel: () => void;
}

type TPending = IUnaryPending | { kind: "stream"; handlers: IStreamHandlers };

export interface IPendingCalls {
  entries: Map<string, TPending>;
  nextId: number;
  write: (frame: TClientFrame) => void;
}

export function createPendingCalls(write: (frame: TClientFrame) => void): IPendingCalls {
  return { entries: new Map(), nextId: 0, write };
}

export function startCall(
  calls: IPendingCalls,
  tag: TRpcTag,
  payload: unknown,
  entry: TPending,
): string {
  calls.nextId += 1;

  const id = String(calls.nextId);

  calls.entries.set(id, entry);
  calls.write({ _tag: FRAME.request, id, tag, payload, headers: [] });

  return id;
}

export function interruptCall(calls: IPendingCalls, id: string): void {
  if (!calls.entries.delete(id)) return;

  calls.write({ _tag: FRAME.interrupt, requestId: id });
}

export function settleCall(calls: IPendingCalls, id: string, outcome: TRpcOutcome): void {
  const entry = calls.entries.get(id);

  calls.entries.delete(id);

  if (entry?.kind === "unary") {
    entry.cancel();
    entry.resolve(outcome);
  }

  if (entry?.kind === "stream") entry.handlers.onEnd(outcome);
}

export function failAllCalls(calls: IPendingCalls): void {
  const entries = [...calls.entries.values()];

  calls.entries.clear();

  for (const entry of entries) {
    if (entry.kind === "stream") {
      entry.handlers.onEnd({ kind: "lost" });

      continue;
    }

    entry.cancel();
    entry.reject(new AppError("t3_unreachable", "T3 connection lost"));
  }
}
