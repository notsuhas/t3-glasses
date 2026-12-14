import type { ITitleHit } from "./rank.ts";

interface IThreadRow {
  threadId: string;
  projectId: string;
  title: string;
  project: string;
  updatedAtMs: number;
  branch?: string;
  pullRequest?: string;
}

const MIN_FUZZY_LENGTH = 4;
const EXACT_SCORE = 1;
const PREFIX_SCORE = 0.8;
const FUZZY_SCORE = 0.6;
const METADATA_WEIGHT = 0.85;

function words(text: string): string[] {
  return (
    text
      .normalize()
      .toLowerCase()
      .match(/[\p{L}\p{N}]+/gu) ?? []
  );
}

function oneEditAway(left: string, right: string): boolean {
  if (Math.abs(left.length - right.length) > 1) return false;

  let mismatch = 0;

  while (mismatch < left.length && left[mismatch] === right[mismatch]) mismatch += 1;

  if (left.length < right.length) return left.slice(mismatch) === right.slice(mismatch + 1);
  if (left.length > right.length) return left.slice(mismatch + 1) === right.slice(mismatch);

  return (
    left.slice(mismatch + 1) === right.slice(mismatch + 1) ||
    (left[mismatch] === right[mismatch + 1] &&
      left[mismatch + 1] === right[mismatch] &&
      left.slice(mismatch + 2) === right.slice(mismatch + 2))
  );
}

function scoreWord(term: string, word: string): number {
  if (term === word) return EXACT_SCORE;
  if (word.startsWith(term)) return PREFIX_SCORE;
  if (term.length >= MIN_FUZZY_LENGTH && oneEditAway(term, word)) return FUZZY_SCORE;

  return 0;
}

function bestWordScore(term: string, candidates: string[]): number {
  return candidates.reduce((score, word) => Math.max(score, scoreWord(term, word)), 0);
}

export function deriveTitleHits(
  query: string,
  rows: readonly IThreadRow[],
  projectId?: string,
): ITitleHit[] {
  const terms = words(query);

  if (!terms.length) return [];

  return rows.flatMap((row) => {
    if (projectId !== undefined && row.projectId !== projectId) return [];

    const title = words(row.title);
    const metadata = words([row.project, row.branch, row.pullRequest].join(" "));

    const scores = terms.map((term) =>
      Math.max(bestWordScore(term, title), bestWordScore(term, metadata) * METADATA_WEIGHT),
    );

    if (scores.includes(0)) return [];

    const score = scores.reduce((sum, value) => sum + value, 0) / scores.length;

    return [{ threadId: row.threadId, score, updatedAtMs: row.updatedAtMs }];
  });
}
