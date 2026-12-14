import { expect, test } from "bun:test";

import { deriveTitleHits, rankThreadMatches, type IMessageHit, type ITitleHit } from "../index.ts";

const title = { threadId: "title", score: 1, updatedAtMs: 1_000 };

const message = {
  threadId: "message",
  quality: 0.8,
  messageCreatedAtMs: 2_000,
  snippet: "Tested login",
};

const corroboration = { ...message, threadId: "title" };

test.each<[string, ITitleHit[], IMessageHit[], string[], boolean]>([
  ["no matches", [], [], [], false],
  ["exact title beats message", [title], [message], ["title", "message"], true],
  [
    "legacy result with no quality or date",
    [],
    [{ threadId: "legacy", snippet: "Login" }],
    ["legacy"],
    true,
  ],
  ["merged by thread ID", [title], [corroboration, message], ["title", "message"], true],
  [
    "close scores need disambiguation",
    [{ ...title, score: 0.55 }],
    [message],
    ["message", "title"],
    false,
  ],
  [
    "recency breaks score ties",
    [title, { ...title, threadId: "newer", updatedAtMs: 3_000 }],
    [],
    ["newer", "title"],
    false,
  ],
  [
    "ID breaks timestamp ties",
    [title, { ...title, threadId: "earlier" }],
    [],
    ["earlier", "title"],
    false,
  ],
])("%s", (_name, titleHits, messageHits, ids, clearWinner) => {
  const result = rankThreadMatches(titleHits, messageHits);

  expect(result.matches.map(({ threadId }) => threadId)).toEqual(ids);
  expect(result.clearWinner).toBe(clearWinner);

  if (messageHits.includes(corroboration)) expect(result.matches[0]?.snippet).toBe(message.snippet);
});

test.each([
  ["login", undefined, ["login", "branch"]],
  ["lgoin", "app", ["login"]],
  ["android login", undefined, ["login"]],
  ["login #42", undefined, ["branch"]],
  ["login crash", undefined, []],
])("title and metadata query %s in %s", (query, scope, ids) => {
  const rows = [
    {
      threadId: "login",
      title: "Fix login",
      project: "Android Tools",
      projectId: "app",
      updatedAtMs: 1_000,
    },
    {
      threadId: "branch",
      title: "Tests",
      project: "Server",
      projectId: "server",
      updatedAtMs: 500,
      branch: "fix/login",
      pullRequest: "#42",
    },
  ];

  expect(deriveTitleHits(query, rows, scope).map(({ threadId }) => threadId)).toEqual(ids);
});
