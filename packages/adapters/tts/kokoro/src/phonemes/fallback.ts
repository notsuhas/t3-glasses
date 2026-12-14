const DIGRAPHS: ReadonlyMap<string, string> = new Map([
  ["th", "θ"],
  ["sh", "ʃ"],
  ["ch", "ʧ"],
  ["ph", "f"],
  ["ck", "k"],
  ["ng", "ŋ"],
  ["ee", "i"],
  ["oo", "u"],
  ["qu", "kw"],
]);

const LETTERS: ReadonlyMap<string, string> = new Map([
  ["a", "æ"],
  ["b", "b"],
  ["c", "k"],
  ["d", "d"],
  ["e", "ɛ"],
  ["f", "f"],
  ["g", "ɡ"],
  ["h", "h"],
  ["i", "ɪ"],
  ["j", "ʤ"],
  ["k", "k"],
  ["l", "l"],
  ["m", "m"],
  ["n", "n"],
  ["o", "ɑ"],
  ["p", "p"],
  ["q", "k"],
  ["r", "ɹ"],
  ["s", "s"],
  ["t", "t"],
  ["u", "ʌ"],
  ["v", "v"],
  ["w", "w"],
  ["x", "ks"],
  ["y", "j"],
  ["z", "z"],
]);

const STRESS = "ˈ";

// Rough letter-to-sound for words neither lexicon knows, stressed on the first syllable.
export function soundOut(word: string): string {
  const lower = word.toLowerCase();

  let phonemes = STRESS;
  let index = 0;

  while (index < lower.length) {
    const digraph = DIGRAPHS.get(lower.slice(index, index + 2));

    phonemes += digraph ?? LETTERS.get(lower.charAt(index)) ?? "";
    index += digraph ? 2 : 1;
  }

  return phonemes;
}
