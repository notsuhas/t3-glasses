import { Repeater } from "@repeaterjs/repeater";

import { audio } from "./audio.ts";

interface IPcmFrame {
  samples: Int16Array;
  sampleRateHz: number;
  channels: number;
}

let readers = 0;

function decode(base64: string): Int16Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);

  return new Int16Array(bytes.buffer, 0, bytes.length >> 1);
}

export function encodePcm(samples: Int16Array): string {
  const bytes = new Uint8Array(samples.buffer, samples.byteOffset, samples.byteLength);

  let binary = "";

  for (const byte of bytes) binary += String.fromCharCode(byte);

  return btoa(binary);
}

// Captured mic PCM in JS; the host forwards it only while someone reads.
export function pcmFrames(signal: AbortSignal): AsyncIterable<IPcmFrame> {
  return new Repeater<IPcmFrame>(async (push, stop) => {
    const subscription = audio.addListener("onPcm", (event) => {
      void push({ samples: decode(event.pcmBase64), sampleRateHz: event.sampleRate, channels: 1 });
    });

    signal.addEventListener("abort", () => stop(), { once: true });

    if (signal.aborted) stop();

    readers += 1;

    if (readers === 1) await audio.setJsPcmEnabled(true).catch(() => stop());

    await stop;

    subscription.remove();
    readers -= 1;

    if (readers === 0) await audio.setJsPcmEnabled(false).catch(() => {});
  });
}
