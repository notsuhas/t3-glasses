import { expect, test } from "bun:test";

import type { IPcmFrame } from "@repo/core/slots";
import type { ISocketHandlers } from "@repo/t3-client";

import { createT3SttAdapter, type IT3SttOptions } from "../index.ts";

const baseUrl = "https://t3.test";
const token = "test-token";
const signal = new AbortController().signal;

async function* frames(): AsyncIterable<IPcmFrame> {
  yield { samples: new Int16Array([-32_768, 0, 16_384]), channels: 1, sampleRateHz: 16_000 };
}

test("uses a media ticket, waits for ready, then streams binary PCM and yields transcripts", async () => {
  const opened = Promise.withResolvers<ISocketHandlers>();
  const sent: (string | Uint8Array)[] = [];
  const requests: string[] = [];

  let closes = 0;

  const adapter = createT3SttAdapter({
    baseUrl,
    token,
    timers: { schedule: () => () => {} },
    fetch: async (url, request) => {
      expect(request.headers?.authorization).toBe("Bearer test-token");
      requests.push(new URL(url).pathname);

      return {
        status: 200,
        json: async () =>
          requests.length === 1
            ? {
                supported: true,
                state: "ready",
                supportsStreaming: true,
                supportsStreamPcm16: true,
              }
            : { ticket: "media ticket" },
      };
    },
    openSocket: (url, handlers) => {
      expect(url).toBe("wss://t3.test/ws/voice?wsTicket=media+ticket");
      opened.resolve(handlers);

      return {
        send: (data) => {
          sent.push(data);

          if (data instanceof Uint8Array) {
            handlers.onMessage(
              JSON.stringify({
                type: "update",
                revision: 1,
                text: { committed: "Hi ", tentative: "there" },
              }),
            );
          } else if (JSON.parse(data).type === "finish") {
            handlers.onMessage(JSON.stringify({ type: "finished", text: "Hi there." }));
          }
        },
        close: () => {
          closes++;
        },
      };
    },
  });

  const transcription = Array.fromAsync(adapter.transcribe(frames(), "en", signal));
  const socket = await opened.promise;

  socket.onOpen();

  expect(sent).toHaveLength(1);

  expect(JSON.parse(String(sent[0]))).toMatchObject({
    type: "start",
    options: { speechLanguage: "en" },
    audioEncoding: "pcm16",
  });

  socket.onMessage(JSON.stringify({ type: "ready" }));

  expect(await transcription).toEqual([
    { kind: "partial", text: "Hi there" },
    { kind: "final", text: "Hi there." },
  ]);

  expect(sent[1]).toEqual(Uint8Array.of(0, 128, 0, 0, 0, 64));
  expect(requests).toEqual(["/api/voice/status", "/api/auth/websocket-ticket/media"]);
  expect(closes).toBe(1);
});

test("posts length-prefixed options and Float32 PCM when the selected model cannot stream", async () => {
  const fetch: IT3SttOptions["fetch"] = async (url, request) => {
    if (url.endsWith("/status")) {
      return {
        status: 200,
        json: async () => ({ supported: true, state: "ready", supportsStreaming: false }),
      };
    }

    const body = request.body;

    if (!(body instanceof Uint8Array)) throw new Error("Expected PCM bytes");

    const view = new DataView(body.buffer, body.byteOffset, body.byteLength);
    const length = view.getUint32(0, true);
    const settings = new TextDecoder().decode(body.subarray(4, 4 + length));

    expect(url).toBe("https://t3.test/api/voice/transcribe");
    expect(request.method).toBe("POST");
    expect(request.headers?.["content-type"]).toBe("application/octet-stream");
    expect(JSON.parse(settings)).toMatchObject({ speechLanguage: "fr", speechCustomWords: [] });

    expect([0, 4, 8].map((offset) => view.getFloat32(4 + length + offset, true))).toEqual([
      -1, 0, 0.5,
    ]);

    return { status: 200, json: async () => ({ text: "Bonjour" }) };
  };

  const adapter = createT3SttAdapter({
    baseUrl,
    token,
    fetch,
    timers: { schedule: () => () => {} },
    openSocket: () => {
      throw new Error("Unexpected voice socket");
    },
  });

  expect(await Array.fromAsync(adapter.transcribe(frames(), "fr", signal))).toEqual([
    { kind: "final", text: "Bonjour" },
  ]);
});
