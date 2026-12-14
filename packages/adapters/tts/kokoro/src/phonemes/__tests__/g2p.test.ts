import { describe, expect, test } from "bun:test";

import { toPhonemes } from "../g2p.ts";
import { parseLexicon } from "../lexicon.ts";
import { numberWords } from "../numbers.ts";

const silver = { hello: "hˈɛlO", world: "wˈɜɹld", two: "tˈu" };

const gold = {
  hello: "həlˈO",
  read: { DEFAULT: "ɹˈid", VBD: "ɹˈɛd" },
  missing: null,
  A: "ˈA",
  P: "pˈi",
  I: "ˈI",
  thousand: "θˈWzᵊnd",
  twenty: "twˈɛnti",
  six: "sˈɪks",
};

const lexicon = parseLexicon([silver, gold]);

describe("toPhonemes", () => {
  test.each([
    ["gold wins over silver", "Hello, world.", "həlˈO, wˈɜɹld."],
    ["default reading", "read", "ɹˈid"],
    ["acronym is spelled", "API", "ˈApˈiˈI"],
    ["unknown word is sounded out", "Jarvis", "ˈʤæɹvɪs"],
    ["null entry falls back", "missing", "ˈmɪssɪŋ"],
    ["possessive", "world's", "wˈɜɹldz"],
    ["number", "2026", "tˈu θˈWzᵊnd twˈɛnti sˈɪks"],
    ["dashes split words", "hello-world!", "həlˈO wˈɜɹld!"],
  ])("%s", (_name, text, expected) => {
    expect(toPhonemes(text, lexicon)).toBe(expected);
  });
});

describe("numberWords", () => {
  test.each([
    ["0", "zero"],
    ["15", "fifteen"],
    ["40", "forty"],
    ["101", "one hundred one"],
    ["1200000", "one million two hundred thousand"],
    ["0044123456789", "zero zero four four one two three four five six seven eight nine"],
  ])("%s", (digits, expected) => {
    expect(numberWords(digits)).toBe(expected);
  });
});
