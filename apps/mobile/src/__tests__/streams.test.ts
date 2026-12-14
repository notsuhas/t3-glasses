import { expect, test } from "bun:test";

import type { TThreadItem } from "@repo/t3-client";

import { reduceShell } from "../state/streams/shell.ts";
import { reduceThread } from "../state/streams/thread.ts";
import { row, shell } from "./fixture.ts";

test("resuming a thread merges overlapping deltas without duplicating the snapshot or final reply", () => {
  const message = {
    id: "m",
    role: "assistant",
    threadId: row.id,
    runId: row.activeRunId,
    text: "One",
    streaming: true,
    createdAt: row.updatedAt,
    updatedAt: row.updatedAt,
  } satisfies Extract<TThreadItem, { kind: "message" }>["message"];

  const snapshot = reduceThread(undefined, {
    kind: "snapshot",
    snapshotSequence: 1,
    projection: { thread: row, runs: [], messages: [message], runtimeRequests: [] },
  });

  const delta = {
    kind: "text-delta",
    messageId: "m",
    sequence: 2,
    chunk: "ne two",
    offset: 1,
    done: true,
  } satisfies TThreadItem;

  const replayed = reduceThread(reduceThread(snapshot, delta), delta);

  expect(replayed?.messages).toEqual([{ ...message, text: "One two", streaming: false }]);
  expect(reduceThread(replayed, { kind: "ignored" })).toBe(replayed);

  expect(
    reduceThread(replayed, { kind: "message", message: { ...message, text: "Final" }, sequence: 3 })
      ?.messages,
  ).toEqual([{ ...message, text: "Final" }]);
});

test("archiving removes active threads, and late archive removals preserve restored rows", () => {
  const archived = reduceShell(shell, {
    kind: "thread.updated",
    location: "archive",
    thread: row,
    sequence: 2,
  });

  const restored = reduceShell(archived, {
    kind: "thread.updated",
    location: "active",
    thread: row,
    sequence: 3,
  });

  expect(archived.threads).toEqual([]);

  expect(
    reduceShell(restored, {
      kind: "thread.removed",
      location: "archive",
      threadId: row.id,
      sequence: 4,
    }),
  ).toEqual(shell);

  expect(
    reduceShell(restored, { kind: "project.removed", projectId: row.projectId, sequence: 5 }),
  ).toEqual({ projects: [], threads: [] });
});

test("explicit new chats override a running thread, and missing replies never become launches", async () => {
  await import("./platform.ts");

  const { DEFAULT_SETTINGS } = await import("@repo/core/settings");
  const { targetFor } = await import("../state/t3/target.ts");

  const settings = {
    ...DEFAULT_SETTINGS,
    brain: { ...DEFAULT_SETTINGS.brain, project: "Docs" },
  };

  expect(targetFor(shell, settings, undefined, row.id, true)).toEqual({
    kind: "new",
    projectId: row.projectId,
  });

  expect(targetFor(shell, settings, "removed")).toBeUndefined();

  expect(targetFor(shell, settings, row.id)).toEqual({
    kind: "existing",
    threadId: row.id,
    mode: "steer_active",
    runId: "r1",
  });

  expect(
    targetFor(shell, {
      ...settings,
      threads: {
        ...settings.threads,
        midRunSpeech: "queue",
        policy: "pinned",
        pinnedThreadId: row.id,
      },
    }),
  ).toEqual({
    kind: "existing",
    threadId: row.id,
    mode: "queue_after_active",
  });
});
