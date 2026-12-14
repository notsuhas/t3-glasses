const ONES = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
];

const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

const SCALES = [
  [1_000_000_000, "billion"],
  [1_000_000, "million"],
  [1_000, "thousand"],
  [100, "hundred"],
] as const;

const MAX_DIGITS = 12;

// Long digit runs (codes, phone numbers) are read digit by digit.
export function numberWords(digits: string): string {
  if (digits.length > MAX_DIGITS)
    return digits
      .split("")
      .map((digit) => ONES[Number(digit)])
      .join(" ");

  return say(Number(digits));
}

function say(value: number): string {
  for (const [size, word] of SCALES) {
    if (value >= size) {
      const rest = value % size;

      return [say(Math.floor(value / size)), word, rest ? say(rest) : ""].filter(Boolean).join(" ");
    }
  }

  if (value < ONES.length) return ONES[value] ?? "";

  const ones = value % 10;

  return [TENS[Math.floor(value / 10)], ones ? ONES[ones] : ""].filter(Boolean).join(" ");
}
