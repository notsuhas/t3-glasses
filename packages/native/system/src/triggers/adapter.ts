import { isTriggerFresh } from "./freshness.ts";
import type { ISystemTrigger, TTriggerKind } from "./types.ts";

const TRIGGER_EVENT = "onTrigger";

const SOURCE = "action-button";

interface ISubscription {
  remove(): void;
}

export interface ITriggerNative {
  addListener(
    event: typeof TRIGGER_EVENT,
    listener: (trigger: ISystemTrigger) => void,
  ): ISubscription;
  drainTriggers(): Promise<ISystemTrigger[]>;
}

interface ITriggerAdapterOptions {
  native: ITriggerNative;
  now: () => number;
}

// Mirrors @repo/core's ITriggerAdapter structurally; native packages can't import core.
interface ISystemTriggerEvent {
  source: typeof SOURCE;
  kind: TTriggerKind;
}

interface IAdapterInfo {
  id: string;
  label: string;
  latency: "instant";
  data: "device";
  cost: "free";
  offline: boolean;
}

const INFO: IAdapterInfo = {
  id: "system",
  label: "Action Button and Shortcuts",
  latency: "instant",
  data: "device",
  cost: "free",
  offline: true,
};

async function* streamTriggers(
  options: ITriggerAdapterOptions,
  signal: AbortSignal,
): AsyncGenerator<ISystemTriggerEvent> {
  if (signal.aborted) return;

  const { promise, resolve } =
    Promise.withResolvers<ReadableStreamDefaultController<ISystemTrigger>>();

  const readable = new ReadableStream<ISystemTrigger>({ start: resolve });
  const controller = await promise;
  const close = () => controller.close();

  const push = (trigger: ISystemTrigger) => {
    if (!signal.aborted) controller.enqueue(trigger);
  };

  const subscription = options.native.addListener(TRIGGER_EVENT, push);

  signal.addEventListener("abort", close, { once: true });

  const reader = readable.getReader();

  try {
    for (const trigger of await options.native.drainTriggers()) push(trigger);

    while (!signal.aborted) {
      const next = await reader.read();

      if (next.done) break;

      if (isTriggerFresh(next.value, options.now()))
        yield { source: SOURCE, kind: next.value.kind };
    }
  } finally {
    subscription.remove();
    signal.removeEventListener("abort", close);
    reader.releaseLock();
  }
}

export function createSystemTriggerAdapter(options: ITriggerAdapterOptions) {
  return {
    describe: () => ({ ...INFO }),
    events: (signal: AbortSignal) => streamTriggers(options, signal),
  };
}
