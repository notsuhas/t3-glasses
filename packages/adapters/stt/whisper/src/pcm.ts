const SAMPLE_BYTES = 2;
const PCM_SCALE = 32_768;

export function unpackWhisperPcm(encoded: string): ArrayBuffer {
  const bytes = atob(encoded);
  const pcm = new Float32Array(bytes.length / SAMPLE_BYTES);

  for (let index = 0; index < pcm.length; index++) {
    const offset = index * SAMPLE_BYTES;
    const low = bytes.charCodeAt(offset);
    const high = bytes.charCodeAt(offset + 1);
    const signed = (high << 24) >> 16;

    pcm[index] = (signed + low) / PCM_SCALE;
  }

  return pcm.buffer;
}
