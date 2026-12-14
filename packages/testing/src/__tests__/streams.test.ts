import { describe, expect, test } from "bun:test";

import type { AppError } from "@repo/core/errors";
import { createT3Client, type TShellItem, type TThreadItem } from "@repo/t3-client";

import {
  createFakeT3,
  drain,
  FIXTURE_IDS,
  recordFailure,
  recordStream,
  shellChunks,
  threadChunks,
  threadResumeChunks,
} from "../index.ts";

const SUBSCRIBE_THREAD = "orchestration.subscribeThread";

const SUBSCRIBE_SHELL = "orchestration.subscribeShell";

describe("thread stream", () => {
  test("replays recorded frames, acks each chunk and ignores unknown kinds", async () => {
    const t3 = createFakeT3();
    const items: TThreadItem[] = [];

    t3.server.replay(recordStream(SUBSCRIBE_THREAD, threadChunks));

    const client = createT3Client(t3.options);

    client.subscribeThread(FIXTURE_IDS.thread, { onItem: (item) => items.push(item) });
    await drain();

    const received = t3.server.connections[0]?.received ?? [];

    expect(received.find((frame) => frame._tag === "Request")?.payload).toEqual({
      threadId: FIXTURE_IDS.thread,
      acceptTextDeltas: true,
    });

    expect(received.filter((frame) => frame._tag === "Ack")).toHaveLength(threadChunks.length);

    expect(items.map((item) => item.kind)).toEqual([
      "snapshot",
      "synchronized",
      "text-delta",
      "ignored",
      "ignored",
      "ignored",
      "runtime-request",
      "message",
      "run",
      "thread",
    ]);

    expect(items[2]).toEqual({
      kind: "text-delta",
      sequence: 21,
      messageId: FIXTURE_IDS.assistantMessage,
      offset: 0,
      chunk: "Fixed it.",
      done: false,
    });

    expect(items.at(-2)).toMatchObject({ kind: "run", run: { status: "completed" } });

    expect(items.at(-1)).toMatchObject({
      kind: "thread",
      eventType: "thread.provider-switched",
      thread: { modelSelection: { instanceId: "claude" } },
    });

    client.close();
  });
});

describe("thread stream recovery", () => {
  test("resumes from the last sequence after the socket drops", async () => {
    const t3 = createFakeT3();
    const items: TThreadItem[] = [];

    t3.server.replay(recordStream(SUBSCRIBE_THREAD, threadChunks));
    t3.server.replay(recordStream(SUBSCRIBE_THREAD, threadResumeChunks));

    const client = createT3Client(t3.options);

    client.subscribeThread(FIXTURE_IDS.thread, { onItem: (item) => items.push(item) });
    await drain();
    t3.server.connections[0]?.drop();
    t3.timers.advance(500);
    await drain();

    const resumed = t3.server.connections[1]?.received.find((frame) => frame._tag === "Request");

    expect(resumed?.payload).toEqual({
      threadId: FIXTURE_IDS.thread,
      acceptTextDeltas: true,
      afterSequence: 28,
    });

    expect(items.at(-1)).toMatchObject({ kind: "run", sequence: 29, run: { id: "run-2" } });
    client.close();
  });

  test("a failed subscription reports a AppError", async () => {
    const t3 = createFakeT3();
    const errors: AppError[] = [];

    t3.server.replay(
      recordFailure(SUBSCRIBE_THREAD, {
        _tag: "OrchestrationV2GetThreadProjectionError",
        threadId: "missing",
        message: "Thread not found",
      }),
    );

    const client = createT3Client(t3.options);

    client.subscribeThread("missing", { onItem: () => {}, onError: (error) => errors.push(error) });
    await drain();
    expect(errors.map((error) => error.code)).toEqual(["t3_rejected"]);
    client.close();
  });
});

describe("shell stream", () => {
  test("parses rows and keeps cursor sequences for resume", async () => {
    const t3 = createFakeT3();
    const items: TShellItem[] = [];

    t3.server.replay(recordStream(SUBSCRIBE_SHELL, shellChunks));

    const client = createT3Client(t3.options);

    client.subscribeShell({ onItem: (item) => items.push(item) });
    await drain();

    expect(items.map((item) => item.kind)).toEqual([
      "snapshot",
      "synchronized",
      "thread.updated",
      "ignored",
      "ignored",
    ]);

    expect(items[0]).toMatchObject({
      snapshot: {
        projects: [{ id: FIXTURE_IDS.project }],
        threads: [{ status: "running", activeRunId: FIXTURE_IDS.run }],
      },
    });

    expect(items[2]).toMatchObject({ thread: { status: "completed", activeRunId: null } });
    expect(items[3]).toEqual({ kind: "ignored", sequence: 12 });
    client.close();
  });
});
