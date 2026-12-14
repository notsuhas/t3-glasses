import type { NativeModule } from "expo";
import { z } from "zod";

const MODULE_NAME = "WhisperStt";
const PLUGIN_EVENT = "onPluginEvent";
const CAPACITY = 3;

const utteranceSchema = z.object({ pcm: z.string() });

declare class WhisperSttModule extends NativeModule {
  start(id: string): Promise<void>;

  stop(id: string): Promise<void>;
}

let sequence = 0;

let active = false;

export async function* utteranceBatches(signal: AbortSignal): AsyncGenerator<string> {
  const [{ requireNativeModule }, { audio }] = await Promise.all([
    import("expo"),
    import("@repo/native-audio"),
  ]);

  const { promise, resolve } = Promise.withResolvers<ReadableStreamDefaultController<string>>();
  const readable = new ReadableStream<string>({ start: resolve }, { highWaterMark: CAPACITY });
  const controller = await promise;

  if (signal.aborted) return;

  if (active) throw new Error("Whisper capture is already active.");

  const id = `whisper-stt-${++sequence}`;
  const native = requireNativeModule<WhisperSttModule>(MODULE_NAME);

  active = true;

  let ended = false;

  const end = () => {
    if (ended) return;

    ended = true;
    controller.close();
  };

  const subscription = audio.addListener(PLUGIN_EVENT, ({ pluginId, name, body }) => {
    if (ended || pluginId !== id) return;

    if (name === "end") {
      end();

      return;
    }

    if (name !== "utterance") return;

    const result = utteranceSchema.safeParse(body);

    if (!result.success) return;

    if ((controller.desiredSize ?? 0) <= 0) {
      ended = true;
      controller.error(new Error("Whisper transcription could not keep up."));

      return;
    }

    controller.enqueue(result.data.pcm);
  });

  signal.addEventListener("abort", end, { once: true });

  const reader = readable.getReader();

  try {
    await native.start(id);

    while (!signal.aborted) {
      const next = await reader.read();

      if (next.done || signal.aborted) break;

      yield next.value;
    }
  } finally {
    signal.removeEventListener("abort", end);
    subscription.remove();
    reader.releaseLock();

    try {
      await native.stop(id);
    } finally {
      active = false;
    }
  }
}
