import { AppError } from "@repo/core/errors";

import { deriveGateConfig, type IGateConfig } from "./config.ts";
import type { IVadOptions, TSpeechEvent } from "./types.ts";

export interface IWatchPorts {
  load(config: IGateConfig): Promise<void>;
  unload(): Promise<void>;
  setEnabled(enabled: boolean): Promise<void>;
  events(signal: AbortSignal): AsyncIterable<{ name: string }>;
}

// Must match the event names the native consumers emit.
const EDGES: Readonly<Record<string, TSpeechEvent>> = {
  speechStart: { kind: "start" },
  speechEnd: { kind: "end" },
};

const FAILED = "failed";

export async function* watch(
  ports: IWatchPorts,
  options: IVadOptions,
  signal: AbortSignal,
): AsyncGenerator<TSpeechEvent> {
  await ports.load(deriveGateConfig(options));
  await ports.setEnabled(true);

  try {
    for await (const event of ports.events(signal)) {
      if (event.name === FAILED)
        throw new AppError("audio_unavailable", "Voice activity detection stopped.");

      const edge = EDGES[event.name];

      if (edge) yield edge;
    }
  } finally {
    await ports.setEnabled(false);
    await ports.unload();
  }
}
