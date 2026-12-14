import type { AppError } from "@repo/core/errors";

import type { TRpcTag } from "../protocol/constants.ts";
import type { TStreamEnd } from "../protocol/pending-calls.ts";
import type { IRpcSession } from "../protocol/session.ts";
import { failureError } from "../schemas/failure.ts";

export interface IStreamListener<T> {
  onItem: (item: T) => void;
  onError?: (error: AppError) => void;
}

export interface ISubscription {
  close: () => void;
}

export interface IStreamSpec<T> {
  tag: TRpcTag;
  payload: (afterSequence: number | undefined) => unknown;
  parse: (value: unknown) => T;
  sequence: (item: T) => number | undefined;
}

interface IEntry {
  attach: (session: IRpcSession) => void;
  fail: (error: AppError) => void;
}

export interface IStreamRegistry {
  open: <T>(spec: IStreamSpec<T>, listener: IStreamListener<T>) => ISubscription;
  attach: (session: IRpcSession) => void;
  fail: (error: AppError) => void;
}

// Streams resume after a reconnect from the last sequence they delivered.
export function createStreamRegistry(): IStreamRegistry {
  const entries = new Set<IEntry>();

  let current: IRpcSession | undefined;

  return {
    open: (spec, listener) => {
      let lastSequence: number | undefined;
      let interrupt = () => {};

      const onValues = (values: readonly unknown[]) => {
        for (const value of values) {
          const item = spec.parse(value);

          lastSequence = spec.sequence(item) ?? lastSequence;
          listener.onItem(item);
        }
      };

      const onEnd = (end: TStreamEnd) => {
        if (end.kind === "lost") return;

        entries.delete(entry);

        if (end.kind === "failure") listener.onError?.(failureError(end.failure, spec.tag));
      };

      const entry: IEntry = {
        attach: (session) => {
          interrupt = session.stream(spec.tag, spec.payload(lastSequence), { onValues, onEnd });
        },
        fail: (error) => {
          entries.delete(entry);
          listener.onError?.(error);
        },
      };

      entries.add(entry);

      if (current) entry.attach(current);

      return {
        close: () => {
          entries.delete(entry);
          interrupt();
        },
      };
    },
    attach: (session) => {
      current = session;

      for (const entry of entries) entry.attach(session);
    },
    fail: (error) => {
      current = undefined;

      for (const entry of entries) entry.fail(error);
    },
  };
}
