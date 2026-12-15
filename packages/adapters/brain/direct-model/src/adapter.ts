import { createParser } from "eventsource-parser";
import { z } from "zod";

import { AppError } from "@repo/core/errors";
import type { IDirectModelAdapter, IDirectModelRequest } from "@repo/core/slots";

const OPTION = {
  id: "direct-model",
  label: "OpenAI-compatible",
  latency: "fast",
  data: "cloud",
  cost: "key",
  offline: false,
} satisfies ReturnType<IDirectModelAdapter["describe"]>;

const COMPLETIONS = "/chat/completions";
const API_VERSION = "/v1";
const DONE = "[DONE]";

const completion = z.object({
  choices: z.array(
    z.object({
      delta: z.object({ content: z.string().nullish() }).optional(),
      finish_reason: z.string().nullish(),
    }),
  ),
});

interface IModelRequest {
  method: "POST";
  headers: Record<string, string>;
  body: string;
  signal: AbortSignal;
}

interface IDirectModelOptions {
  baseUrl: string;
  model: string;
  getApiKey(): string | Promise<string>;
  fetch?: (url: string, init: IModelRequest) => Promise<Pick<Response, "ok" | "body">>;
}

export function createDirectModelAdapter(options: IDirectModelOptions): IDirectModelAdapter {
  return { describe: () => OPTION, answer: (request, signal) => answer(options, request, signal) };
}

async function* answer(
  options: IDirectModelOptions,
  request: IDirectModelRequest,
  signal: AbortSignal,
): AsyncIterable<string> {
  const url = endpoint(options.baseUrl);
  const fetchResponse = options.fetch ?? fetch;

  signal.throwIfAborted();

  const key = await options.getApiKey();

  signal.throwIfAborted();

  const response = await fetchResponse(url, {
    method: "POST",
    headers: {
      authorization: `Bearer ${key}`,
      "content-type": "application/json",
      accept: "text/event-stream",
    },
    body: JSON.stringify({
      model: options.model,
      stream: true,
      messages: [
        ...(request.instructions ? [{ role: "system", content: request.instructions }] : []),
        { role: "user", content: request.text },
      ],
    }),
    signal,
  }).catch(() => {
    signal.throwIfAborted();

    throw new AppError("t3_unreachable", "Could not reach the direct model");
  });

  if (!response.ok || !response.body) {
    throw new AppError("t3_rejected", "The direct model refused the request");
  }

  yield* readStream(response.body, signal);
}

async function* readStream(
  body: ReadableStream<Uint8Array>,
  signal: AbortSignal,
): AsyncIterable<string> {
  const reader = body.getReader();
  const decode = new TextDecoder();
  const deltas: string[] = [];

  let ended = false;
  let finished = false;

  const parser = createParser({
    onEvent: ({ data }) => {
      if (ended) return;

      if (data === DONE) {
        ended = true;

        return;
      }

      const chunk = completion.parse(JSON.parse(data));

      for (const choice of chunk.choices) {
        if (choice.delta?.content) deltas.push(choice.delta.content);

        if (choice.finish_reason != null) finished = true;
      }
    },
  });

  const onAbort = () => void reader.cancel().catch(() => {});

  signal.addEventListener("abort", onAbort, { once: true });

  try {
    while (!ended) {
      signal.throwIfAborted();

      const { value, done } = await reader.read();

      signal.throwIfAborted();

      parser.feed(decode.decode(value, { stream: !done }));

      for (const delta of deltas.splice(0)) yield delta;

      if (done) break;
    }

    if (!ended && !finished) throw new Error("Missing completion marker");
  } catch {
    signal.throwIfAborted();

    throw new AppError("t3_protocol_mismatch", "The direct model stream ended unexpectedly");
  } finally {
    signal.removeEventListener("abort", onAbort);

    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

function endpoint(baseUrl: string): string {
  try {
    const url = new URL(baseUrl);

    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    ) {
      throw new Error("Invalid direct model endpoint");
    }

    const path = url.pathname.replace(/\/+$/, "");

    url.pathname = path.endsWith(COMPLETIONS)
      ? path
      : `${path.endsWith(API_VERSION) ? path : path + API_VERSION}${COMPLETIONS}`;

    return url.href;
  } catch {
    throw new AppError("settings_invalid", "Invalid direct model endpoint");
  }
}
