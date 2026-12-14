const SAMPLE_BYTES = 2;

interface IAudioFrame {
  samples: Int16Array;
  sampleRateHz: number;
  channels: number;
}

export function encodePcm(frame: IAudioFrame, rate: number): Uint8Array {
  const samples = resample(frame, rate);
  const bytes = new Uint8Array(samples.length * SAMPLE_BYTES);
  const view = new DataView(bytes.buffer);

  for (let index = 0; index < samples.length; index++) {
    view.setInt16(index * SAMPLE_BYTES, samples[index] ?? 0, true);
  }

  return bytes;
}

export function decodePcm(bytes: Uint8Array, sampleRateHz: number): IAudioFrame {
  if (bytes.length % SAMPLE_BYTES !== 0) {
    throw new Error("Invalid realtime PCM audio");
  }

  const samples = new Int16Array(bytes.length / SAMPLE_BYTES);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  for (let index = 0; index < samples.length; index++) {
    samples[index] = view.getInt16(index * SAMPLE_BYTES, true);
  }

  return { samples, sampleRateHz, channels: 1 };
}

export function resample(frame: IAudioFrame, rate: number): Int16Array {
  const { samples, sampleRateHz, channels } = frame;

  if (
    !Number.isInteger(channels) ||
    channels < 1 ||
    samples.length % channels !== 0 ||
    !Number.isFinite(sampleRateHz) ||
    sampleRateHz <= 0
  ) {
    throw new Error("Invalid realtime microphone format");
  }

  if (channels === 1 && sampleRateHz === rate) return samples;

  const count = samples.length / channels;
  const ratio = sampleRateHz / rate;
  const output = new Int16Array(Math.round(count / ratio));

  for (let index = 0; index < output.length; index++) {
    const position = index * ratio;
    const left = Math.floor(position);
    const right = Math.min(left + 1, count - 1);
    const first = mono(samples, channels, left);
    const second = mono(samples, channels, right);

    output[index] = Math.round(first + (second - first) * (position - left));
  }

  return output;
}

function mono(samples: Int16Array, channels: number, index: number): number {
  let sum = 0;

  for (let channel = 0; channel < channels; channel++)
    sum += samples[index * channels + channel] ?? 0;

  return sum / channels;
}
