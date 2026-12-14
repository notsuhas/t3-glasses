import type { NativeModule } from "expo";
import { z } from "zod";

import type { TTranscript } from "@repo/core/slots";

const MODULE_NAME = "SystemStt";

const TRANSCRIPT = "onTranscript";
const END = "onEnd";
const ERROR = "onError";

const transcriptSchema = z.object({
  id: z.string(),
  kind: z.enum(["partial", "final"]),
  text: z.string(),
});

declare class SystemSttModule extends NativeModule<{
  [TRANSCRIPT]: (value: unknown) => void;
  [END]: (event: { id: string }) => void;
  [ERROR]: (event: { id: string }) => void;
}> {
  start(id: string, language: string): Promise<void>;

  stop(id: string): Promise<void>;
}

let sequence = 0;

export async function* openRecognition(
  language: string,
  signal: AbortSignal,
): AsyncGenerator<TTranscript> {
  const { requireNativeModule } = await import("expo");

  if (signal.aborted) return;

  const native = requireNativeModule<SystemSttModule>(MODULE_NAME);
  const id = `system-stt-${++sequence}`;

  const { promise, resolve } =
    Promise.withResolvers<ReadableStreamDefaultController<TTranscript>>();

  const readable = new ReadableStream<TTranscript>({ start: resolve });
  const controller = await promise;

  if (signal.aborted) return;

  let ended = false;

  function end(error?: Error) {
    if (ended) return;

    ended = true;

    if (error) controller.error(error);
    else controller.close();
  }

  const abort = () => end();

  const subscriptions = [
    native.addListener(TRANSCRIPT, (payload) => {
      const result = transcriptSchema.safeParse(payload);

      if (!ended && result.success && result.data.id === id) {
        const { kind, text } = result.data;

        controller.enqueue({ kind, text });
      }
    }),
    native.addListener(END, (event) => {
      if (event.id === id) end();
    }),
    native.addListener(ERROR, (event) => {
      if (event.id === id) end(new Error("Recognizer stopped."));
    }),
  ];

  signal.addEventListener("abort", abort, { once: true });

  const reader = readable.getReader();

  try {
    await native.start(id, language);

    while (!signal.aborted) {
      const next = await reader.read();

      if (next.done || signal.aborted) break;

      yield next.value;
    }
  } finally {
    signal.removeEventListener("abort", abort);

    for (const subscription of subscriptions) subscription.remove();

    reader.releaseLock();
    await native.stop(id);
  }
}
