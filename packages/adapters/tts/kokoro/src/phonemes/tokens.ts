import { PAD, SPACE, VOCAB } from "./vocab.ts";

// Kokoro takes 512 ids including the two pads.
const MAX_TOKENS = 510;

const SENTENCES = /[^.!?…]+[.!?…]*/g;

// One chunk per sentence keeps the first audio quick; long sentences split at a word boundary.
export function toTokenChunks(phonemes: string): number[][] {
  return (phonemes.match(SENTENCES) ?? [])
    .map((sentence) => encode(sentence.trim()))
    .filter((ids) => ids.length > 0)
    .flatMap(split)
    .map((ids) => [PAD, ...ids, PAD]);
}

// Code points, not graphemes: combining marks such as the nasal tilde are ids of their own.
function encode(text: string): number[] {
  return Array.from(text).flatMap((symbol) => {
    const id = VOCAB.get(symbol);

    return id === undefined ? [] : [id];
  });
}

function split(ids: number[]): number[][] {
  if (ids.length <= MAX_TOKENS) return [ids];

  const space = ids.lastIndexOf(SPACE, MAX_TOKENS);
  const cut = space > 0 ? space : MAX_TOKENS;

  return [ids.slice(0, cut), ...split(ids.slice(space > 0 ? cut + 1 : cut))];
}
