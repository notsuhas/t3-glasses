import { expect, mock, test } from "bun:test";

import type { IPlaybackChunk, TPlaybackEnd } from "@repo/native-audio";

import { createT3TtsAdapter } from "../index.ts";

type TFetch = NonNullable<Parameters<typeof createT3TtsAdapter>[0]["fetch"]>;

function fixture(fetch: TFetch) {
  const firstPlay = Promise.withResolvers<IPlaybackChunk>();

  let ended: ((event: { utteranceId: string; reason: TPlaybackEnd }) => void) | undefined;

  const finishUtterance = mock(async (utteranceId: string) => {
    ended?.({ utteranceId, reason: "finished" });
  });

  const stopPlayback = mock(async () => {});
  const remove = mock(() => {});

  const adapter = createT3TtsAdapter({
    baseUrl: "https://t3.test",
    token: "test-token",
    provider: "local",
    model: "test-model",
    createId: () => "utterance",
    fetch,
    playback: {
      play: async (chunk) => firstPlay.resolve(chunk),
      finishUtterance,
      stopPlayback,
      addListener: (_event, listener) => {
        ended = listener;

        return { remove };
      },
    },
  });

  return { adapter, firstPlay, finishUtterance, stopPlayback, remove };
}

test("discovers available voices even when the host does not support recognition", async () => {
  const { adapter } = fixture(async (url, init) => {
    expect(init.headers).toMatchObject({ authorization: "Bearer test-token" });

    switch (new URL(url).pathname) {
      case "/api/voice/status":
        return Response.json({ supported: false, reason: "test" });
      case "/api/voice/synthesis/xai/models":
        return Response.json({
          models: [{ id: "m", name: "Model", voices: ["v"], voiceNames: { v: "Voice" } }],
        });
      case "/api/voice/synthesis/local/models":
        return Response.json({
          models: [{ id: "m", name: "Model", voices: [], install: { state: "downloadable" } }],
        });
      default:
        return new Response(null, { status: 422 });
    }
  });

  expect(await adapter.listVoices(new AbortController().signal)).toEqual([
    { provider: "xai", modelId: "m", voiceId: "v", label: "Voice" },
  ]);
});

test("decodes real MP3 split across reads and stops playback before the HTTP stream ends", async () => {
  const bytes = new Uint8Array(
    await Bun.file(new URL("./tone.mp3", import.meta.url)).arrayBuffer(),
  );

  const cancelled = Promise.withResolvers<void>();

  const { adapter, firstPlay, stopPlayback, finishUtterance, remove } = fixture(
    async (url, init) => {
      switch (new URL(url).pathname) {
        case "/api/voice/synthesis/local/stream":
          expect(init.headers).toMatchObject({ authorization: "Bearer test-token" });

          expect(JSON.parse(String(init.body))).toEqual({
            model: "test-model",
            text: "Hello",
            voice: "voice",
            speed: 1,
            language: "en",
          });

          return Response.json({ token: "audio-token" });
        case "/api/voice/synthesis/audio":
          expect(new URL(url).searchParams.get("token")).toBe("audio-token");
          expect(init.headers).toBeUndefined();

          return {
            ok: true,
            status: 200,
            json: async () => {
              throw new Error("Unexpected JSON read");
            },
            body: new ReadableStream({
              start(stream) {
                stream.enqueue(bytes.slice(0, 19));
                stream.enqueue(bytes.slice(19));
              },
              cancel() {
                cancelled.resolve();
              },
            }),
          };
        default:
          throw new Error("Unexpected synthesis request");
      }
    },
  );

  const speaking = adapter.speak(
    "Hello",
    { voiceId: "voice", speed: 1, language: "en" },
    new AbortController().signal,
  );

  const aborted = speaking.catch((error: unknown) => error);
  const chunk = await firstPlay.promise;

  await adapter.stop();

  expect(chunk).toMatchObject({ utteranceId: "utterance", sampleRate: 24_000, channels: 2 });
  expect(Buffer.from(chunk.pcmBase64, "base64").some((byte) => byte !== 0)).toBe(true);
  expect(await aborted).toMatchObject({ name: "AbortError" });
  await cancelled.promise;

  expect(stopPlayback).toHaveBeenCalledTimes(1);
  expect(finishUtterance).toHaveBeenCalledTimes(0);
  expect(remove).toHaveBeenCalledTimes(1);
});

test("finishes the native utterance after the audio stream ends", async () => {
  const bytes = await Bun.file(new URL("./tone.mp3", import.meta.url)).arrayBuffer();

  const { adapter, finishUtterance, stopPlayback } = fixture(async (url) =>
    new URL(url).pathname.endsWith("/stream")
      ? Response.json({ token: "audio-token" })
      : new Response(bytes),
  );

  await adapter.speak("Hello", { speed: 1, language: "en" }, new AbortController().signal);

  expect(finishUtterance).toHaveBeenCalledWith("utterance");
  expect(stopPlayback).toHaveBeenCalledTimes(0);
});
