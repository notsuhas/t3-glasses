import {
  appThread,
  approvalRequest,
  assistantMessage,
  FIXTURE_IDS,
  projectShell,
  runRecord,
  threadShell,
} from "./records.ts";

const OCCURRED = "2026-12-14T10:00:30.000Z";

const eventBase = { id: "event-1", threadId: FIXTURE_IDS.thread, occurredAt: OCCURRED };

// subscribeShell chunks: snapshot, live updates, and kinds Jarvis skips.
export const shellChunks: unknown[][] = [
  [
    {
      kind: "snapshot",
      snapshot: {
        schemaVersion: 1,
        snapshotSequence: 10,
        threads: [threadShell],
        archivedThreads: [],
        projects: [projectShell],
      },
    },
  ],
  [{ kind: "synchronized", throughSequence: 10 }],
  [
    {
      kind: "thread.updated",
      sequence: 11,
      location: "active",
      thread: { ...threadShell, status: "completed", activeRunId: null },
    },
    { kind: "cursor", sequence: 12 },
    { kind: "shell.reticulated", sequence: 13, splines: true },
  ],
];

// subscribeThread chunks with acceptTextDeltas, including an unknown event and item kind.
export const threadChunks: unknown[][] = [
  [
    {
      kind: "snapshot",
      snapshotSequence: 20,
      projection: {
        thread: appThread,
        runs: [runRecord],
        attempts: [],
        nodes: [],
        subagents: [],
        providerSessions: [],
        providerThreads: [],
        providerTurns: [],
        runtimeRequests: [],
        messages: [],
        plans: [],
        turnItems: [],
        checkpointScopes: [],
        checkpoints: [],
        contextHandoffs: [],
        contextTransfers: [],
        visibleTurnItems: [],
        updatedAt: OCCURRED,
      },
    },
    { kind: "synchronized" },
  ],
  [
    {
      kind: "text-delta",
      sequence: 21,
      target: "message",
      id: FIXTURE_IDS.assistantMessage,
      offset: 0,
      chunk: "Fixed it.",
      occurredAt: OCCURRED,
    },
    {
      kind: "text-delta",
      sequence: 22,
      target: "turn-item",
      id: "item-1",
      offset: 0,
      chunk: "thinking",
      occurredAt: OCCURRED,
    },
  ],
  [
    {
      kind: "event",
      sequence: 23,
      event: { ...eventBase, type: "thread.vibes-updated", payload: { vibe: "good" } },
    },
    { kind: "prompt-suggestion", sequence: 24, text: "Run the tests again?" },
  ],
  [
    {
      kind: "event",
      sequence: 25,
      event: { ...eventBase, type: "runtime-request.updated", payload: approvalRequest },
    },
  ],
  [
    {
      kind: "event",
      sequence: 26,
      event: { ...eventBase, type: "message.updated", payload: assistantMessage },
    },
    {
      kind: "event",
      sequence: 27,
      event: {
        ...eventBase,
        type: "run.updated",
        payload: { ...runRecord, status: "completed", completedAt: OCCURRED },
      },
    },
  ],
  [
    {
      kind: "event",
      sequence: 28,
      event: {
        ...eventBase,
        type: "thread.provider-switched",
        payload: { ...appThread, modelSelection: { instanceId: "claude", model: "opus" } },
      },
    },
  ],
];

// What a resumed subscription replays after sequence 28.
export const threadResumeChunks: unknown[][] = [
  [
    {
      kind: "event",
      sequence: 29,
      event: { ...eventBase, type: "run.created", payload: { ...runRecord, id: "run-2" } },
    },
  ],
];
