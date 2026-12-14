import { expect, mock, test } from "bun:test";

import type { IPcmFrame, IRealtimeTools } from "@repo/core/slots";

import { createGeminiLiveRealtimeAdapter } from "../index.ts";

type TOpenSocket = Parameters<typeof createGeminiLiveRealtimeAdapter>[0]["openSocket"];

async function* audio(): AsyncIterable<IPcmFrame> {
  yield { samples: Int16Array.of(-1, 1), sampleRateHz: 16_000, channels: 1 };
}

test("negotiates Live audio, sends look and T3 tool results, and drops interrupted audio", async () => {
  const opened = Promise.withResolvers<Parameters<TOpenSocket>[1]>();
  const inputEnded = Promise.withResolvers<void>();
  const toolReplies = Promise.withResolvers<void>();
  const sent: unknown[] = [];
  const close = mock(() => {});
  const bargeIn = mock(() => {});

  const look = mock<IRealtimeTools["look"]>(async () => ({
    bytes: Uint8Array.of(1, 2),
    mimeType: "image/jpeg",
    width: 1,
    height: 1,
  }));

  const askT3 = mock<IRealtimeTools["askT3"]>(async () => ({ threadId: "thread", runId: "run" }));
  const cancellation = new AbortController();

  let replies = 0;

  const adapter = createGeminiLiveRealtimeAdapter({
    getApiKey: () => "test-key",
    timers: { schedule: () => () => {} },
    onBargeIn: bargeIn,
    openSocket: (url, handlers) => {
      expect(new URL(url).searchParams.get("key")).toBe("test-key");
      opened.resolve(handlers);

      return {
        send: (raw) => {
          const event = JSON.parse(raw);

          sent.push(event);

          if (event.realtimeInput?.audioStreamEnd) inputEnded.resolve();

          if (event.toolResponse && ++replies === 2) toolReplies.resolve();
        },
        close,
      };
    },
  });

  const output = adapter
    .converse(audio(), { look, askT3 }, cancellation.signal)
    [Symbol.asyncIterator]();

  const first = output.next();
  const socket = await opened.promise;
  const send = (message: unknown) => socket.onMessage(JSON.stringify(message));

  const chunk = {
    modelTurn: { parts: [{ inlineData: { mimeType: "audio/pcm;rate=24000", data: "//8BAA==" } }] },
  };

  socket.onOpen();

  expect(sent).toHaveLength(1);

  expect(sent[0]).toMatchObject({
    setup: { model: "models/gemini-4-live", generationConfig: { responseModalities: ["AUDIO"] } },
  });

  send({ setupComplete: {} });

  await inputEnded.promise;

  expect(sent[1]).toEqual({
    realtimeInput: { audio: { mimeType: "audio/pcm;rate=16000", data: "//8BAA==" } },
  });

  send({
    toolCall: {
      functionCalls: [
        { id: "snap", name: "look", args: {} },
        { id: "task", name: "ask_t3", args: { text: "Run the checks" } },
      ],
    },
  });

  await toolReplies.promise;

  expect(askT3.mock.calls[0]?.[0]).toBe("Run the checks");

  expect(sent).toContainEqual({
    toolResponse: {
      functionResponses: [
        {
          id: "snap",
          name: "look",
          response: { frame: { $ref: "look-frame" } },
          parts: [
            { inlineData: { mimeType: "image/jpeg", data: "AQI=", displayName: "look-frame" } },
          ],
        },
      ],
    },
  });

  expect(sent).toContainEqual({
    toolResponse: {
      functionResponses: [
        { id: "task", name: "ask_t3", response: { threadId: "thread", runId: "run" } },
      ],
    },
  });

  send({ serverContent: chunk });

  expect(await first).toEqual({
    done: false,
    value: { samples: Int16Array.of(-1, 1), sampleRateHz: 24_000, channels: 1 },
  });

  send({ serverContent: chunk });
  send({ serverContent: { interrupted: true } });
  socket.onClose({ code: 1000 });

  expect(await output.next()).toMatchObject({ done: true });
  expect(bargeIn).toHaveBeenCalledTimes(1);
  expect(close).toHaveBeenCalledTimes(1);
});
