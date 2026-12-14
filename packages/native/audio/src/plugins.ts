import { Repeater } from "@repeaterjs/repeater";

import { audio } from "./audio.ts";

export interface IPluginEvent {
  name: string;
  body: Record<string, unknown>;
}

// Events one native PCM plugin emits through the host, until the signal aborts.
export function pluginEvents(pluginId: string, signal: AbortSignal): AsyncIterable<IPluginEvent> {
  return new Repeater<IPluginEvent>(async (push, stop) => {
    const subscription = audio.addListener("onPluginEvent", (event) => {
      if (event.pluginId === pluginId) void push({ name: event.name, body: event.body });
    });

    signal.addEventListener("abort", () => stop(), { once: true });

    if (signal.aborted) stop();

    await stop;

    subscription.remove();
  });
}
