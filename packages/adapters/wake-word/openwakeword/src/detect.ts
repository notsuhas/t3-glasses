import { AppError } from "@repo/core/errors";
import type { IWakeWordOptions } from "@repo/core/slots";
import type { IModelFile, TModelFetch } from "@repo/native-models";

import { EMBEDDING_MODEL, MEL_MODEL } from "./catalog.ts";
import { deriveWakeConfig } from "./config.ts";

export interface IWakeLoad {
  melUri: string;
  embeddingUri: string;
  modelUri: string;
  threshold: number;
  refractoryFrames: number;
}

export interface IDetectPorts {
  fetch(files: readonly IModelFile[], signal: AbortSignal): Promise<TModelFetch>;
  uri(file: IModelFile): string;
  load(config: IWakeLoad): Promise<void>;
  unload(): Promise<void>;
  setEnabled(enabled: boolean): Promise<void>;
  events(signal: AbortSignal): AsyncIterable<{ name: string }>;
}

// Must match the event names the native consumers emit.
const DETECTED = "detected";

const FAILED = "failed";

export async function* detect(
  ports: IDetectPorts,
  options: IWakeWordOptions,
  signal: AbortSignal,
): AsyncGenerator<void> {
  const config = deriveWakeConfig(options);

  if (config.kind === "unknown") {
    throw new AppError("settings_invalid", `No openWakeWord model for "${config.requested}".`);
  }

  const fetched = await ports.fetch([MEL_MODEL, EMBEDDING_MODEL, config.model], signal);

  if (fetched.kind === "failed") {
    throw new AppError("audio_unavailable", `Could not get ${fetched.file}.`, {
      cause: fetched.cause,
    });
  }

  await ports.load({
    melUri: ports.uri(MEL_MODEL),
    embeddingUri: ports.uri(EMBEDDING_MODEL),
    modelUri: ports.uri(config.model),
    threshold: config.threshold,
    refractoryFrames: config.refractoryFrames,
  });

  await ports.setEnabled(true);

  try {
    for await (const event of ports.events(signal)) {
      if (event.name === FAILED)
        throw new AppError("audio_unavailable", "Wake word detection stopped.");

      if (event.name === DETECTED) yield;
    }
  } finally {
    await ports.setEnabled(false);
    await ports.unload();
  }
}
