import "../../../__tests__/platform.ts";
import { expect, test } from "bun:test";

import { row, shell } from "../../../__tests__/fixture.ts";

const { threadRows } = await import("../../../state/streams/rows.ts");
const { filterThreads, search } = await import("../results.ts");

test("this week starts at local Monday and remote hits respect the selected project and period", () => {
  const monday = new Date(2026, 11, 14);
  const sunday = new Date(monday.getTime() - 1);

  const threads = threadRows({
    ...shell,
    threads: [
      { ...row, id: "last", updatedAt: sunday.toISOString() },
      { ...row, id: "current", updatedAt: monday.toISOString() },
      { ...row, id: "other", projectId: "other", updatedAt: monday.toISOString() },
    ],
  });

  const selected = filterThreads(threads, "Docs", "thisWeek", monday.getTime());

  const hits = threads.map((item) => ({
    threadId: item.id,
    projectId: item.project,
    source: "message",
    snippet: "update the changelog",
    messageCreatedAt: null,
  }));

  expect(search(selected, "changelog", hits).map((item) => item.id)).toEqual(["current"]);
});
