import { z } from "zod";

const ENTRY = z.union([z.string(), z.null(), z.record(z.string(), z.string().nullable())]);

const LEXICON = z.record(z.string(), ENTRY);

export type TLexicon = ReadonlyMap<string, string>;

// Later sources win; part-of-speech entries use their DEFAULT reading.
export function parseLexicon(sources: readonly unknown[]): TLexicon {
  const lexicon = new Map<string, string>();

  for (const source of sources) {
    for (const [word, entry] of Object.entries(LEXICON.parse(source))) {
      const phonemes = typeof entry === "object" && entry !== null ? entry.DEFAULT : entry;

      if (phonemes) lexicon.set(word, phonemes);
    }
  }

  return lexicon;
}
