import { speechTokens } from "./tokens.ts";

interface ISpeakableOptions {
  flush?: boolean;
  readCodeAloud?: boolean;
}

interface ISpeakableSplit {
  chunks: string[];
  remainder: string;
}

const ABBREVIATION = /(?:\b(?:mr|mrs|ms|dr|prof|st|vs|etc)\.|(?:\b[a-z]\.){2,})$/iu;

function clean(text: string): string {
  return text
    .replace(/^[ \t]{0,3}(?:#{1,6}\s+|>\s*|[-*+]\s+)/gmu, "")
    .replace(/\*\*([^*\n]+)\*\*|__([^_\n]+)__|~~([^~\n]+)~~/gu, "$1$2$3")
    .replace(/\*([^*\n]+)\*|(?<![\p{L}\p{N}])_([^_\n]+)_(?![\p{L}\p{N}])/gu, "$1$2")
    .replace(/\s+([.!?,])/gu, "$1")
    .replace(/\s+/gu, " ")
    .trim();
}

function appendChunk(chunks: string[], text: string): void {
  const spoken = clean(text);

  if (/[\p{L}\p{N}\p{S}]/u.test(spoken)) chunks.push(spoken);
}

function isPendingPeriod(text: string, pending: string, streamingEdge: boolean): boolean {
  return text.startsWith(".") && (ABBREVIATION.test(pending) || streamingEdge);
}

export function splitSpeakable(
  deltas: readonly string[],
  options: ISpeakableOptions = {},
): ISpeakableSplit {
  const { flush = false, readCodeAloud = false } = options;
  const source = deltas.join("");
  const chunks: string[] = [];

  let pending = "";
  let cursor = 0;
  let cut = 0;

  for (const { kind, start, end, text } of speechTokens(source, flush)) {
    pending += source.slice(cursor, start);
    cursor = end;

    if (kind === "incomplete-code" && !flush) return { chunks, remainder: source.slice(cut) };

    const speakable = kind === "boundary" || kind === "markup" || readCodeAloud;

    pending += speakable ? text : " ";

    if (kind === "boundary" && !isPendingPeriod(text, pending, !flush && end === source.length)) {
      appendChunk(chunks, pending);
      pending = "";
      cut = end;
    }

    if (kind === "code" && !pending.trim()) cut = end;
  }

  if (flush) {
    appendChunk(chunks, pending + source.slice(cursor));

    return { chunks, remainder: "" };
  }

  return { chunks, remainder: source.slice(cut) };
}
