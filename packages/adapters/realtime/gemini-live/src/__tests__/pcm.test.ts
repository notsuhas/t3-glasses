import { expect, test } from "bun:test";

import { decodePcm, encodePcm, resample } from "../../../pcm.ts";

test("downmixes stereo and interpolates PCM when the provider rate differs", () => {
  const audio = { samples: Int16Array.of(-1200, -800, 800, 1200), sampleRateHz: 8000, channels: 2 };

  expect(resample(audio, 16_000)).toEqual(Int16Array.of(-1000, 0, 1000, 1000));

  expect(decodePcm(encodePcm(audio, 16_000), 16_000)).toEqual({
    samples: Int16Array.of(-1000, 0, 1000, 1000),
    sampleRateHz: 16_000,
    channels: 1,
  });
});
