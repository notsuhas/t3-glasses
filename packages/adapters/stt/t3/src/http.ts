import { z } from "zod";

import { AppError } from "@repo/core/errors";

import type { IT3SttOptions } from "./adapter.ts";

const STATUS_PATH = "/api/voice/status";
const TRANSCRIBE_PATH = "/api/voice/transcribe";
const TICKET_PATH = "/api/auth/websocket-ticket/media";
const SOCKET_PATH = "/ws/voice";
const OPTIONS_LENGTH_BYTES = 4;

export const MAX_TRANSCRIBE_BODY_BYTES = 1024 * 1024 * 1024;

const status = z.discriminatedUnion("supported", [
  z.object({ supported: z.literal(false) }),
  z.object({
    supported: z.literal(true),
    state: z.string(),
    supportsStreaming: z.boolean(),
    supportsBufferedStreaming: z.boolean().optional(),
    supportsStreamPcm16: z.boolean().optional(),
  }),
]);

const ticket = z.object({ ticket: z.string().min(1) });
const transcript = z.object({ text: z.string() });

export type TSpeechOptions = ReturnType<typeof speechOptions>;

export function speechOptions(language: string) {
  return {
    speechLanguage: language || "auto",
    speechTranslateToEnglish: false,
    speechCustomWords: [],
    speechRemoveFillerWords: true,
    speechSilenceFiltering: true,
  };
}

export function getStatus(options: IT3SttOptions, signal: AbortSignal) {
  return request(options, STATUS_PATH, "GET", signal, status);
}

export async function mintMediaTicket(
  options: IT3SttOptions,
  signal: AbortSignal,
): Promise<string> {
  const issued = await request(options, TICKET_PATH, "POST", signal, ticket);
  const url = new URL(SOCKET_PATH, options.baseUrl);

  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  url.searchParams.set("wsTicket", issued.ticket);

  return url.href;
}

export async function postAudio(
  options: IT3SttOptions,
  speech: TSpeechOptions,
  blocks: readonly Uint8Array[],
  bytes: number,
  signal: AbortSignal,
): Promise<string> {
  const metadata = new TextEncoder().encode(JSON.stringify(speech));
  const size = OPTIONS_LENGTH_BYTES + metadata.length + bytes;

  if (size > MAX_TRANSCRIBE_BODY_BYTES) {
    throw new AppError("audio_unavailable", "Recording exceeds the T3 transcription limit");
  }

  const payload = new Uint8Array(size);

  new DataView(payload.buffer).setUint32(0, metadata.length, true);
  payload.set(metadata, OPTIONS_LENGTH_BYTES);

  let offset = OPTIONS_LENGTH_BYTES + metadata.length;

  for (const block of blocks) {
    payload.set(block, offset);
    offset += block.length;
  }

  return (await request(options, TRANSCRIBE_PATH, "POST", signal, transcript, payload)).text;
}

async function request<T>(
  options: IT3SttOptions,
  path: string,
  method: "GET" | "POST",
  signal: AbortSignal,
  schema: z.ZodType<T>,
  body?: Uint8Array,
): Promise<T> {
  signal.throwIfAborted();

  const response = await options
    .fetch(new URL(path, options.baseUrl).href, {
      method,
      headers: {
        authorization: `Bearer ${options.token}`,
        ...(body && { "content-type": "application/octet-stream" }),
      },
      ...(body && { body }),
      signal,
    })
    .catch(() => {
      signal.throwIfAborted();

      throw new AppError("t3_unreachable", "Could not reach T3 voice");
    });

  signal.throwIfAborted();

  if (response.status === 401 || response.status === 403) {
    throw new AppError("t3_unauthorized", "T3 refused voice authentication");
  }

  if (response.status < 200 || response.status >= 300) {
    throw new AppError("t3_rejected", "T3 refused the voice request");
  }

  const parsed = schema.safeParse(await response.json().catch(() => undefined));

  signal.throwIfAborted();

  if (!parsed.success)
    throw new AppError("t3_protocol_mismatch", "T3 sent an unreadable voice response");

  return parsed.data;
}
