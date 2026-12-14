import { soundOut } from "./fallback.ts";
import type { TLexicon } from "./lexicon.ts";
import { numberWords } from "./numbers.ts";

const TOKENS = /[A-Za-z]+(?:'[A-Za-z]+)*|\d+|[;:,.!?—…"()“”]/g;

const PUNCTUATION = /^[;:,.!?—…"()“”]$/;

const DIGITS = /^\d+$/;

const ACRONYM = /^[A-Z]{2,5}$/;

const POSSESSIVE = "'s";

const POSSESSIVE_SOUND = "z";

const CLOSING = / ([;:,.!?…)”])/g;

// Lexicon lookup first, then acronym spelling, then a rough letter-to-sound guess.
export function toPhonemes(text: string, lexicon: TLexicon): string {
  const parts: string[] = [];

  for (const [token] of normalize(text).matchAll(TOKENS)) {
    if (PUNCTUATION.test(token)) {
      parts.push(token);
    } else if (DIGITS.test(token)) {
      parts.push(
        numberWords(token)
          .split(" ")
          .map((word) => lookup(word, lexicon))
          .join(" "),
      );
    } else {
      parts.push(lookup(token, lexicon));
    }
  }

  return parts.join(" ").replaceAll(CLOSING, "$1");
}

function normalize(text: string): string {
  return text
    .replaceAll(/[’‘]/g, "'")
    .replaceAll("&", " and ")
    .replaceAll("%", " percent ")
    .replaceAll(/[-_/]/g, " ");
}

function lookup(word: string, lexicon: TLexicon): string {
  const known = lexicon.get(word) ?? lexicon.get(word.toLowerCase());

  if (known) return known;

  if (word.endsWith(POSSESSIVE))
    return lookup(word.slice(0, -POSSESSIVE.length), lexicon) + POSSESSIVE_SOUND;

  if (ACRONYM.test(word))
    return word
      .split("")
      .map((letter) => lexicon.get(letter) ?? "")
      .join("");

  return soundOut(word);
}
