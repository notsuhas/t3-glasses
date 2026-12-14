import { expect, mock, test } from "bun:test";

import type { IDispatchRequest } from "@repo/core/slots";
import type { IT3Client, TRun } from "@repo/t3-client";

import { createT3BrainAdapter } from "../index.ts";

const launch = {
  modelSelection: { instanceId: "agent", model: "default" },
  runtimeMode: "approval-required",
} satisfies Pick<Parameters<IT3Client["launchThread"]>[0], "modelSelection" | "runtimeMode">;

function fixture() {
  const receipts: TRun[] = [
    {
      id: "other-run",
      threadId: "thread",
      status: "running",
      userMessageId: "other",
      requestedAt: "2026-12-14T00:00:02Z",
      startedAt: null,
      completedAt: null,
    },
    {
      id: "real-run",
      threadId: "thread",
      status: "queued",
      userMessageId: "message",
      requestedAt: "2026-12-14T00:00:01Z",
      startedAt: null,
      completedAt: null,
    },
  ];

  const close = mock(() => {});

  const upload = mock<IT3Client["uploadAttachment"]>(async ({ name, type, mimeType, bytes }) => ({
    id: "attachment",
    name,
    type,
    mimeType,
    sizeBytes: bytes.length,
  }));

  const dispatch = mock<IT3Client["dispatchMessage"]>(async () => ({
    sequence: 3,
    messageId: "message",
  }));

  const createThread = mock<IT3Client["launchThread"]>(async () => ({
    threadId: "thread",
    resumed: false,
  }));

  const client = {
    launchThread: createThread,
    dispatchMessage: dispatch,
    uploadAttachment: upload,
    subscribeThread: mock<IT3Client["subscribeThread"]>((_id, listener) => {
      listener.onItem({
        kind: "snapshot",
        snapshotSequence: 3,
        projection: {
          thread: {
            id: "thread",
            title: "Title",
            modelSelection: launch.modelSelection,
            runtimeMode: "approval-required",
          },
          messages: [],
          runs: receipts,
          runtimeRequests: [],
        },
      });

      return { close };
    }),
  };

  return {
    adapter: createT3BrainAdapter({ client, launch, timers: { schedule: () => () => {} } }),
    createThread,
    upload,
    dispatch,
    close,
  };
}

test("launches with the uploaded frame and returns the projected initial run", async () => {
  const { adapter, createThread, upload, close } = fixture();
  const frame = { bytes: Uint8Array.of(1, 2), width: 1, height: 1, mimeType: "image/jpeg" };

  const receipt = await adapter.dispatch(
    { target: { kind: "new", projectId: "project" }, text: "Look", frame },
    new AbortController().signal,
  );

  expect(upload).toHaveBeenCalledWith({
    bytes: frame.bytes,
    mimeType: "image/jpeg",
    name: "look",
    type: "image",
  });

  expect(createThread).toHaveBeenCalledWith({
    ...launch,
    projectId: "project",
    title: "Look",
    initialMessage: {
      text: "Look",
      attachments: [
        { id: "attachment", name: "look", type: "image", mimeType: "image/jpeg", sizeBytes: 2 },
      ],
    },
  });

  expect(receipt).toEqual({ threadId: "thread", runId: "real-run" });
  expect(close).toHaveBeenCalledTimes(1);
});

test.each<
  [IDispatchRequest["target"], Parameters<IT3Client["dispatchMessage"]>[0]["mode"], string]
>([
  [
    { kind: "existing", threadId: "thread", mode: "start_immediately" },
    { type: "start_immediately" },
    "real-run",
  ],
  [
    { kind: "existing", threadId: "thread", mode: "queue_after_active" },
    { type: "queue_after_active" },
    "real-run",
  ],
  [
    { kind: "existing", threadId: "thread", mode: "steer_active", runId: "active" },
    { type: "steer_active", targetRunId: "active" },
    "active",
  ],
])("maps dispatch mode %j and reports the correlated run", async (target, mode, runId) => {
  const { adapter, dispatch } = fixture();

  expect(await adapter.dispatch({ target, text: "Task" }, new AbortController().signal)).toEqual({
    threadId: "thread",
    runId,
  });

  expect(dispatch).toHaveBeenCalledWith({
    threadId: "thread",
    text: "Task",
    mode,
    attachments: [],
  });
});
