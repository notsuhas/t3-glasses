import { z } from "zod";

import { AppError } from "@repo/core/errors";
import type { IPcmFrame, TTranscript } from "@repo/core/slots";

import type { ISpeechSocket, IT3SttOptions } from "./adapter.ts";
import type { TSpeechOptions } from "./http.ts";
import { encodePcm, MAX_CHUNK_BYTES } from "./pcm.ts";

const STALL_MS = 120_000;

const tag = z.object({ type: z.string() });

const event = z.discriminatedUnion("type", [
  z.object({ type: z.literal("ready") }),
  z.object({
    type: z.literal("update"),
    text: z.object({ committed: z.string(), tentative: z.string() }).nullable(),
  }),
  z.object({ type: z.literal("finished"), text: z.string() }),
  z.object({ type: z.literal("error") }),
]);

interface IStreamInput {
  options: IT3SttOptions;
  frames: AsyncIterable<IPcmFrame>;
  speech: TSpeechOptions;
  url: string;
  signal: AbortSignal;
  pcm16: boolean;
}

export async function* streamTranscript(input: IStreamInput): AsyncIterable<TTranscript> {
  const { options, frames, speech, url, signal, pcm16 } = input;

  signal.throwIfAborted();

  const channel = Promise.withResolvers<ReadableStreamDefaultController<TTranscript>>();
  const stream = new ReadableStream<TTranscript>({ start: channel.resolve });
  const output = await channel.promise;
  const reader = stream.getReader();

  let socket: ISpeechSocket | undefined;
  let closed = false;
  let ack = Promise.withResolvers<void>();
  let cancelTimer = () => {};
  let latest = "";
  let ready = false;

  function stop(error?: unknown): void {
    if (closed) return;

    closed = true;
    cancelTimer();
    ack.resolve();
    socket?.close();

    if (error === undefined) output.close();
    else output.error(error);
  }

  const onAbort = () => stop(signal.reason);

  function arm(): void {
    cancelTimer();

    cancelTimer = options.timers.schedule(
      () => stop(new AppError("t3_unreachable", "T3 voice stopped responding")),
      STALL_MS,
    );
  }

  async function pump(): Promise<void> {
    for await (const frame of frames) {
      if (closed) return;

      const bytes = encodePcm(frame, pcm16);

      for (let offset = 0; offset < bytes.length; offset += MAX_CHUNK_BYTES) {
        ack = Promise.withResolvers<void>();
        arm();
        socket?.send(bytes.subarray(offset, offset + MAX_CHUNK_BYTES));

        await ack.promise;

        if (closed) return;
      }
    }

    if (closed) return;

    arm();
    socket?.send(JSON.stringify({ type: "finish" }));
  }

  function update(text: string | null): void {
    if (text !== null && text !== latest) {
      latest = text;
      output.enqueue({ kind: "partial", text });
    }

    ack.resolve();
  }

  function startPumping(): void {
    if (ready) return;

    ready = true;

    void pump().catch((error: unknown) => {
      stop(
        error instanceof AppError
          ? error
          : new AppError("audio_unavailable", "T3 transcription stopped"),
      );
    });
  }

  function receive(data: string): void {
    if (closed) return;

    try {
      const parsed = parseEvent(data);

      if (!parsed) return;

      cancelTimer();

      switch (parsed.type) {
        case "ready":
          startPumping();

          break;
        case "update":
          update(parsed.text && `${parsed.text.committed}${parsed.text.tentative}`.trim());

          break;
        case "finished":
          output.enqueue({ kind: "final", text: parsed.text });
          stop();

          break;
        case "error":
          stop(new AppError("t3_rejected", "T3 could not transcribe the recording"));

          break;
        default: {
          const exhaustive: never = parsed;

          return exhaustive;
        }
      }
    } catch {
      stop(new AppError("t3_protocol_mismatch", "T3 sent an unreadable transcript event"));
    }
  }

  try {
    signal.throwIfAborted();
    signal.addEventListener("abort", onAbort, { once: true });
    arm();

    try {
      socket = options.openSocket(url, {
        onOpen: () =>
          socket?.send(
            JSON.stringify({
              type: "start",
              options: speech,
              audioEncoding: pcm16 ? "pcm16" : "float32",
              partialText: true,
            }),
          ),
        onMessage: receive,
        onClose: () => stop(new AppError("t3_unreachable", "T3 closed voice transcription")),
      });
    } catch {
      stop(new AppError("t3_unreachable", "Could not open T3 voice transcription"));
    }

    while (true) {
      const { value, done } = await reader.read();

      if (done) break;

      yield value;
    }
  } finally {
    stop();
    reader.releaseLock();
    signal.removeEventListener("abort", onAbort);
  }
}

function parseEvent(data: string): z.infer<typeof event> | undefined {
  const value: unknown = JSON.parse(data);
  const kind = tag.parse(value).type;

  if (event.options.some((schema) => schema.shape.type.value === kind)) return event.parse(value);
}
