export interface ITitleHit {
  threadId: string;
  score: number;
  updatedAtMs: number;
}

export interface IMessageHit {
  threadId: string;
  quality?: number;
  messageCreatedAtMs?: number | null;
  snippet: string;
}

interface IThreadMatch {
  threadId: string;
  score: number;
  activityAtMs: number;
  snippet?: string;
}

interface IRankedThreadMatches {
  matches: IThreadMatch[];
  clearWinner: boolean;
}

const MAX_MESSAGE_QUALITY = 1.25;
const LEGACY_MESSAGE_QUALITY = 0.3;
const MESSAGE_WEIGHT = 0.9;
const CORROBORATION_BONUS = 0.1;
const CLEAR_WINNER_GAP = 0.12;

function messageQuality(message: IMessageHit | undefined): number {
  if (!message) return 0;

  return Math.min(MAX_MESSAGE_QUALITY, Math.max(0, message.quality ?? LEGACY_MESSAGE_QUALITY));
}

function preferredMessage(candidate: IMessageHit, previous: IMessageHit): boolean {
  const comparison =
    messageQuality(candidate) - messageQuality(previous) ||
    (candidate.messageCreatedAtMs ?? 0) - (previous.messageCreatedAtMs ?? 0);

  return comparison > 0 || (comparison === 0 && candidate.snippet < previous.snippet);
}

function compareMatches(left: IThreadMatch, right: IThreadMatch): number {
  const comparison = right.score - left.score || right.activityAtMs - left.activityAtMs;

  if (comparison || left.threadId === right.threadId) return comparison;

  return left.threadId < right.threadId ? -1 : 1;
}

export function rankThreadMatches(
  titleHits: readonly ITitleHit[],
  messageHits: readonly IMessageHit[],
): IRankedThreadMatches {
  const titles = new Map<string, ITitleHit>();
  const messages = new Map<string, IMessageHit>();

  for (const title of titleHits) {
    const previous = titles.get(title.threadId);

    if (
      !previous ||
      title.score > previous.score ||
      (title.score === previous.score && title.updatedAtMs > previous.updatedAtMs)
    ) {
      titles.set(title.threadId, title);
    }
  }

  for (const message of messageHits) {
    const previous = messages.get(message.threadId);

    if (!previous || preferredMessage(message, previous)) messages.set(message.threadId, message);
  }

  const ids = new Set([...titles.keys(), ...messages.keys()]);

  const matches = Array.from(ids, (threadId): IThreadMatch => {
    const title = titles.get(threadId);
    const message = messages.get(threadId);
    const titleScore = title?.score ?? 0;

    const messageScore = (messageQuality(message) / MAX_MESSAGE_QUALITY) * MESSAGE_WEIGHT;

    return {
      threadId,
      score:
        Math.max(titleScore, messageScore) +
        Math.min(titleScore, messageScore) * CORROBORATION_BONUS,
      activityAtMs: Math.max(title?.updatedAtMs ?? 0, message?.messageCreatedAtMs ?? 0),
      ...(message?.snippet ? { snippet: message.snippet } : {}),
    };
  }).sort(compareMatches);

  const [first, second] = matches;

  return {
    matches,
    clearWinner: first !== undefined && (!second || first.score - second.score >= CLEAR_WINNER_GAP),
  };
}
