import { fromByteArray } from "base64-js";
import type { MPEGDecodedAudio } from "mpg123-decoder";

import { AppError } from "@repo/core/errors";

import type { TPcmPlayback } from "./adapter.ts";

const PCM_BYTES = 2;
const PCM_MIN = -32_768;
const PCM_MAX = 32_767;

export type TDecode = (
  stream: ReadableStream<Uint8Array>,
  signal: AbortSignal,
) => AsyncIterable<TPcmPlayback>;

export async function* decodeMp3(
  stream: ReadableStream<Uint8Array>,
  signal: AbortSignal,
): AsyncIterable<TPcmPlayback> {
  const reader = stream.getReader();
  const onAbort = () => void reader.cancel().catch(() => {});

  signal.addEventListener("abort", onAbort, { once: true });

  try {
    signal.throwIfAborted();

    await ensureWebAssembly();

    const { MPEGDecoder } = await import("mpg123-decoder");
    const decoder = new MPEGDecoder({ enableGapless: false });

    await decoder.ready;

    try {
      while (true) {
        signal.throwIfAborted();

        const result = await reader.read();

        if (result.done) return;

        const pcm = interleave(decoder.decode(result.value));

        if (pcm) yield pcm;
      }
    } finally {
      decoder.free();
    }
  } finally {
    signal.removeEventListener("abort", onAbort);

    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

function interleave(audio: MPEGDecodedAudio): TPcmPlayback | undefined {
  if (audio.errors.length > 0)
    throw new AppError("audio_unavailable", "Could not decode T3 speech");

  if (!audio.samplesDecoded) return;

  const [left, right] = audio.channelData;

  if (!left) throw new AppError("audio_unavailable", "T3 speech contained no playable audio");

  const channels = right ? 2 : 1;
  const bytes = new Uint8Array(audio.samplesDecoded * channels * PCM_BYTES);
  const view = new DataView(bytes.buffer);

  for (let index = 0; index < audio.samplesDecoded; index++) {
    const offset = index * PCM_BYTES * channels;

    view.setInt16(offset, pcm16(left[index] ?? 0), true);

    if (right) view.setInt16(offset + PCM_BYTES, pcm16(right[index] ?? 0), true);
  }

  return { channels, sampleRate: audio.sampleRate, pcmBase64: fromByteArray(bytes) };
}

function pcm16(sample: number): number {
  return Math.round(Math.max(PCM_MIN, Math.min(PCM_MAX, sample * -PCM_MIN)));
}

async function ensureWebAssembly(): Promise<void> {
  if (Reflect.get(globalThis, "WebAssembly")) return;

  const { WebAssembly } = await import("polywasm");

  if (!Reflect.get(globalThis, "WebAssembly")) {
    Object.defineProperty(globalThis, "WebAssembly", {
      value: WebAssembly,
      configurable: true,
      writable: true,
    });
  }
}
