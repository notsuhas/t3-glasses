import { AppError } from "@repo/core/errors";
import type { IPlaybackChunk, TPlaybackEnd } from "@repo/native-audio";

import type { TPcmPlayback } from "./adapter.ts";

export interface IPlayback {
  play(chunk: IPlaybackChunk): Promise<void>;
  finishUtterance(id: string): Promise<void>;
  stopPlayback(): Promise<void>;
  addListener(
    event: "onPlaybackEnd",
    callback: (event: { utteranceId: string; reason: TPlaybackEnd }) => void,
  ): { remove(): void };
}

export async function playStream(
  playback: IPlayback,
  utteranceId: string,
  chunks: (signal: AbortSignal) => AsyncIterable<TPcmPlayback>,
  signal: AbortSignal,
): Promise<void> {
  const ended = Promise.withResolvers<TPlaybackEnd>();
  const controller = new AbortController();
  const playbackSignal = AbortSignal.any([signal, controller.signal]);

  let started = false;
  let drained = false;
  let stopping: Promise<void> | undefined;

  const stopNative = () => {
    if (started && !drained) stopping ??= playback.stopPlayback().catch(() => {});
  };

  const onAbort = () => {
    ended.resolve("stopped");
    stopNative();
  };

  const subscription = playback.addListener("onPlaybackEnd", (event) => {
    if (event.utteranceId !== utteranceId) return;

    drained = true;
    ended.resolve(event.reason);

    if (event.reason !== "finished") controller.abort();
  });

  signal.addEventListener("abort", onAbort, { once: true });

  try {
    playbackSignal.throwIfAborted();

    for await (const chunk of chunks(playbackSignal)) {
      if (playbackSignal.aborted) break;

      started = true;

      await playback.play({ utteranceId, ...chunk });
    }

    signal.throwIfAborted();

    if (!started) throw new AppError("audio_unavailable", "T3 returned no playable speech");

    if (!playbackSignal.aborted) await playback.finishUtterance(utteranceId);

    const reason = await ended.promise;

    signal.throwIfAborted();

    if (reason === "interrupted") {
      throw new AppError("audio_unavailable", "Speech playback was interrupted");
    }
  } catch (error) {
    if (!controller.signal.aborted || signal.aborted) throw error;

    if ((await ended.promise) === "interrupted") {
      throw new AppError("audio_unavailable", "Speech playback was interrupted");
    }
  } finally {
    signal.removeEventListener("abort", onAbort);
    subscription.remove();
    stopNative();

    await stopping;
  }
}
