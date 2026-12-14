const MAX_EDIT_RATIO = 0.2;

function words(text: string): string[] {
  return (
    text
      .normalize("NFKC")
      .toLowerCase()
      .match(/[\p{L}\p{N}]+/gu) ?? []
  );
}

function editDistance(left: string, right: string): number {
  const candidate = Array.from(right);

  let row = Array.from({ length: candidate.length + 1 }, (_, index) => index);

  for (const [index, letter] of Array.from(left).entries()) {
    const next = [index + 1];

    for (const [column, codepoint] of candidate.entries()) {
      const deletion = (row[column + 1] ?? 0) + 1;
      const insertion = (next[column] ?? 0) + 1;
      const replacement = (row[column] ?? 0) + Number(letter !== codepoint);

      next.push(Math.min(deletion, insertion, replacement));
    }

    row = next;
  }

  return row.at(-1) ?? 0;
}

export function matchesPhrase(transcript: string, phrase: string, sensitivity: number): boolean {
  const candidate = words(transcript);
  const expected = words(phrase);

  if (!expected.length || candidate.length < expected.length) return false;

  const needle = expected.join(" ");

  const maxEdits = Math.floor(
    Array.from(needle).length * MAX_EDIT_RATIO * Math.min(1, Math.max(0, sensitivity)),
  );

  for (let start = 0; start <= candidate.length - expected.length; start++) {
    const window = candidate.slice(start, start + expected.length).join(" ");

    if (window === needle || (maxEdits > 0 && editDistance(window, needle) <= maxEdits))
      return true;
  }

  return false;
}
