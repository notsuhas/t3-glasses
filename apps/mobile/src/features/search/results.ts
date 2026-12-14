import { deriveTitleHits, rankThreadMatches } from "@repo/core/thread";
import type { TSearchMatch } from "@repo/t3-client";

import { timestamp } from "../../platform/clock.ts";
import type { IThread } from "../thread/model.ts";

export function search(items: IThread[], term: string, remote?: TSearchMatch[]) {
  if (!term) return items;

  const rows = items.map((item, index) => ({
    threadId: item.id,
    projectId: item.project,
    title: item.title,
    project: item.project,
    updatedAtMs: item.updatedAtMs ?? items.length - index,
  }));

  const tokens = term.toLowerCase().split(/\s+/);

  const messages =
    remote?.map((hit) => ({
      threadId: hit.threadId,
      snippet: hit.snippet,
      ...(hit.quality === undefined ? {} : { quality: hit.quality }),
      messageCreatedAtMs: hit.messageCreatedAt ? timestamp(hit.messageCreatedAt) : null,
    })) ??
    items.flatMap((item, index) => {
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

export function filterThreads(items: IThread[], project: string, period: string, instant: number) {
  if (project === "allProjects" && period === "all") return items;

  const start = new Date(instant);

  const daysSinceMonday = (start.getDay() + 6) % 7;

  start.setDate(start.getDate() - daysSinceMonday);
  start.setHours(0, 0, 0, 0);

  return items.filter((item) => {
    if (project !== "allProjects" && project !== item.project) return false;

    if (period === "thisWeek") {
      if (item.updatedAtMs !== undefined) return item.updatedAtMs >= start.getTime();

      return item.group === "today" || (item.group === "yesterday" && daysSinceMonday > 0);
    }

    return period === "all" || period === item.group;
  });
}
