import { expect, test } from "bun:test";

import { unpackWhisperPcm } from "../pcm.ts";

test("converts signed little-endian microphone samples to Whisper float PCM", () => {
  const pcm = btoa("\x00\x80\xff\xff\x00\x00\x00\x40\xff\x7f");
  const samples = new Float32Array(unpackWhisperPcm(pcm));

  expect([...samples]).toEqual([-1, -1 / 32_768, 0, 0.5, 32_767 / 32_768]);
});
