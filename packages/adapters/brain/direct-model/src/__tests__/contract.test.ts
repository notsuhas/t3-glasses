import { expect, test } from "bun:test";

import { createDirectModelAdapter } from "../index.ts";

const request = { instructions: "Reply briefly.", text: "Say hello." };
const signal = new AbortController().signal;

test("streams deltas from fragmented UTF-8 SSE, preserving the configured v1 prefix", async () => {
  const raw = new TextEncoder().encode(
    'data: {"choices":[{"delta":{"content":"Hé"},"finish_reason":null}]}\r\n\r\n' +
      'data: {"choices":[{"delta":{"content":"llo"},"finish_reason":"stop"}]}\n\n' +
      "data: [DONE]\n\n",
  );

  const split = raw.indexOf(195) + 1;

  const adapter = createDirectModelAdapter({
    baseUrl: "https://model.test/gateway/v1/",
    model: "local-model",
    getApiKey: () => "test-key",
    fetch: async (url, init) => {
      expect(url).toBe("https://model.test/gateway/v1/chat/completions");
      expect(init.headers).toMatchObject({ authorization: "Bearer test-key" });

      if (typeof init.body !== "string") throw new Error("Expected JSON body");

      expect(JSON.parse(init.body)).toEqual({
        model: "local-model",
        stream: true,
        messages: [
          { role: "system", content: request.instructions },
          { role: "user", content: request.text },
        ],
      });

      return new Response(
        new ReadableStream({
          start(controller) {
            controller.enqueue(raw.slice(0, split));
            controller.enqueue(raw.slice(split));
            controller.close();
          },
        }),
      );
    },
  });

  expect(await Array.fromAsync(adapter.answer(request, signal))).toEqual(["Hé", "llo"]);
});

test("aborting a stalled response cancels its reader", async () => {
  const controller = new AbortController();
  const cancelled = Promise.withResolvers<void>();
  const started = Promise.withResolvers<void>();

  const adapter = createDirectModelAdapter({
    baseUrl: "http://localhost:8123",
    model: "model",
    getApiKey: () => "test-key",
    fetch: async () =>
      new Response(
        new ReadableStream({
          pull: () => started.resolve(),
          cancel: () => cancelled.resolve(),
        }),
      ),
  });

  const collecting = Array.fromAsync(adapter.answer(request, controller.signal));
  const rejection = collecting.catch((error: unknown) => error);

  await started.promise;
  controller.abort();

  expect(await rejection).toMatchObject({ name: "AbortError" });
  await cancelled.promise;
});
