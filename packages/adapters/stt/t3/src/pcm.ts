import { AppError } from "@repo/core/errors";
import type { IPcmFrame } from "@repo/core/slots";

const SPEECH_RATE = 16_000;
const PCM16_BYTES = 2;
const FLOAT_BYTES = 4;
const PCM_SCALE = 32_768;
export const MAX_CHUNK_BYTES = SPEECH_RATE * FLOAT_BYTES;

export function encodePcm(frame: IPcmFrame, pcm16: boolean): Uint8Array {
  const { samples, channels, sampleRateHz } = frame;

  if (
    !Number.isInteger(channels) ||
    channels < 1 ||
    !Number.isFinite(sampleRateHz) ||
    sampleRateHz <= 0 ||
    samples.length % channels !== 0
  ) {
    throw new AppError("audio_unavailable", "Invalid microphone audio format");
  }

  const inputLength = samples.length / channels;
  const stride = pcm16 ? PCM16_BYTES : FLOAT_BYTES;
  const output = new Uint8Array(Math.round((inputLength * SPEECH_RATE) / sampleRateHz) * stride);
  const view = new DataView(output.buffer);

  for (let offset = 0; offset < output.length; offset += stride) {
    const position = ((offset / stride) * sampleRateHz) / SPEECH_RATE;
    const left = Math.floor(position);
    const next = Math.min(inputLength - 1, left + 1);
    const start = monoAt(samples, channels, left);
    const end = monoAt(samples, channels, next);
    const sample = start + (end - start) * (position - left);

    if (pcm16) view.setInt16(offset, Math.round(sample), true);
    else view.setFloat32(offset, sample / PCM_SCALE, true);
  }

  return output;
}

function monoAt(input: Int16Array, channels: number, index: number): number {
  let sum = 0;

  for (let channel = 0; channel < channels; channel++) {
    sum += input[index * channels + channel] ?? 0;
  }

  return sum / channels;
}
