import { expect, mock, test } from "bun:test";

import type { IPcmFrame, IRealtimeTools } from "@repo/core/slots";

import { createOpenAiRealtimeAdapter } from "../index.ts";

type TSocket = Parameters<typeof createOpenAiRealtimeAdapter>[0]["openSocket"];

async function* audio(): AsyncIterable<IPcmFrame> {
  yield { samples: Int16Array.of(-1, 1), sampleRateHz: 24_000, channels: 1 };
}

test("uses the GA WebSocket, submits tool outputs together, and truncates at the playback cursor", async () => {
  const opened = Promise.withResolvers<Parameters<TSocket>[1]>();
  const responseRequested = Promise.withResolvers<void>();
  const sent: unknown[] = [];
  const bargeIn = mock(() => 12);

  const look = mock<IRealtimeTools["look"]>(async () => ({
    bytes: Uint8Array.of(1, 2),
    mimeType: "image/jpeg",
    width: 1,
    height: 1,
  }));

  const askT3 = mock<IRealtimeTools["askT3"]>(async () => ({ threadId: "thread", runId: "run" }));

  const adapter = createOpenAiRealtimeAdapter({
    getApiKey: () => "test-key",
    timers: { schedule: () => () => {} },
    onBargeIn: bargeIn,
    openSocket: (url, handlers, headers) => {
      expect(url).toBe("wss://api.openai.com/v1/realtime?model=gpt-realtime-1.5");
      expect(headers).toEqual({ authorization: "Bearer test-key" });
      opened.resolve(handlers);

      return {
        send: (text) => {
          const event = JSON.parse(text);

          sent.push(event);

          if (event.type === "response.create") responseRequested.resolve();
        },
        close: () => {},
      };
    },
  });

  const output = adapter
    .converse(audio(), { look, askT3 }, new AbortController().signal)
    [Symbol.asyncIterator]();

  const first = output.next();
  const socket = await opened.promise;
  const receive = (value: unknown) => socket.onMessage(JSON.stringify(value));

  socket.onOpen();

  expect(sent).toHaveLength(1);

  expect(sent[0]).toMatchObject({
    type: "session.update",
    session: {
      type: "realtime",
      audio: { input: { format: { type: "audio/pcm", rate: 24_000 } } },
    },
  });

  receive({ type: "session.updated" });

  receive({
    type: "response.done",
    response: {
      id: "cancelled",
      status: "cancelled",
      output: [
        {
          type: "function_call",
          name: "ask_t3",
          call_id: "ignored",
          arguments: '{"text":"Ignore"}',
        },
      ],
    },
  });

  receive({
    type: "response.done",
    response: {
      id: "response",
      status: "completed",
      output: [
        { type: "function_call", name: "look", call_id: "camera", arguments: "{}" },
        { type: "function_call", name: "ask_t3", call_id: "agent", arguments: '{"text":"Check"}' },
      ],
    },
  });

  await responseRequested.promise;

  expect(askT3).toHaveBeenCalledTimes(1);
  expect(sent).toContainEqual({ type: "input_audio_buffer.append", audio: "//8BAA==" });

  expect(sent).toContainEqual({
    type: "conversation.item.create",
    item: {
      type: "function_call_output",
      call_id: "agent",
      output: '{"threadId":"thread","runId":"run"}',
    },
  });

  expect(sent).toContainEqual({
    type: "conversation.item.create",
    item: {
      type: "message",
      role: "user",
      content: [{ type: "input_image", image_url: "data:image/jpeg;base64,AQI=" }],
    },
  });

  const chunk = {
    type: "response.output_audio.delta",
    item_id: "assistant",
    response_id: "audio",
    content_index: 0,
    delta: Buffer.alloc(960).toString("base64"),
  };

  receive(chunk);

  expect((await first).value).toEqual({
    samples: new Int16Array(480),
    sampleRateHz: 24_000,
    channels: 1,
  });

  receive(chunk);
  receive({ type: "input_audio_buffer.speech_started" });
  receive(chunk);
  socket.onClose({ code: 1000 });

  expect(await output.next()).toMatchObject({ done: true });
  expect(bargeIn).toHaveBeenCalledWith({ itemId: "assistant", contentIndex: 0 });

  expect(sent).toContainEqual({
    type: "conversation.item.truncate",
    item_id: "assistant",
    content_index: 0,
    audio_end_ms: 12,
  });
});
