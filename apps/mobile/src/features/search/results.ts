import { deriveTitleHits, rankThreadMatches } from "@repo/core/thread";

import type { IThread } from "../thread/model.ts";

export function search(items: IThread[], term: string) {
  if (!term) return items;

  const rows = items.map((item, index) => ({
    threadId: item.id,
    projectId: item.project,
    title: item.title,
    project: item.project,
    updatedAtMs: items.length - index,
  }));

  const tokens = term.toLowerCase().split(/\s+/);

  const messages = items.flatMap((item, index) => {
    const snippet = [
      item.snippet,
      item.summary,
      item.prompt,
      ...(item.turns?.map((turn) => turn.message) ?? []),
    ].find((text) => text && tokens.every((token) => text.toLowerCase().includes(token)));

    return snippet
      ? [{ threadId: item.id, snippet, messageCreatedAtMs: items.length - index }]
      : [];
  });

  const { matches } = rankThreadMatches(deriveTitleHits(term, rows), messages);
  const byId = new Map(items.map((item) => [item.id, item]));

  return matches.flatMap((match) => {
    const item = byId.get(match.threadId);

    if (!item) return [];

    return match.snippet ? [{ ...item, snippet: match.snippet }] : [item];
  });
}
