import { expect, test } from "bun:test";

import {
  deriveThreadTarget,
  type IThreadActivity,
  type IThreadPolicy,
  type IThreadTargetState,
  type TThreadIntent,
  type TThreadTarget,
} from "../index.ts";

const current = { threadId: "current", projectId: "jarvis", lastRunActivityAtMs: 1_000 };
const active = { ...current, activeRunId: "run" };
const other = { threadId: "other", projectId: "project" };
const state = { current, nowMs: 601_000, homeProjectId: "jarvis" };
const request = { kind: "request" } satisfies TThreadIntent;
const launch = { kind: "new", projectId: "jarvis" } satisfies TThreadTarget;

function reuse(thread: IThreadActivity): TThreadTarget {
  return { kind: "existing", threadId: thread.threadId, mode: "start_immediately" };
}

test.each<[string, TThreadIntent, IThreadTargetState, IThreadPolicy, TThreadTarget]>([
  ["at default idle boundary", request, state, {}, reuse(current)],
  ["past default idle boundary", request, { ...state, nowMs: 601_001 }, {}, launch],
  ["custom idle gap", request, state, { idleGapMinutes: 2 }, launch],
  [
    "recent run activity",
    request,
    { ...state, current: { ...current, lastRunActivityAtMs: 600_000 } },
    {},
    reuse(current),
  ],
  [
    "active run outranks idle gap",
    request,
    { ...state, current: active, nowMs: 999_000 },
    {},
    { kind: "existing", threadId: "current", mode: "steer_active", runId: "run" },
  ],
  [
    "queue on active run",
    request,
    { ...state, current: active },
    { midRunSpeech: "queue" },
    { kind: "existing", threadId: "current", mode: "queue_after_active" },
  ],
  ["parallel mode", request, { ...state, current: active }, { midRunSpeech: "parallel" }, launch],
  [
    "new task overrides active run",
    { kind: "new-thread" },
    { ...state, current: active },
    {},
    launch,
  ],
  [
    "new task explicit project",
    { kind: "new-thread", projectId: "project" },
    state,
    {},
    { kind: "new", projectId: "project" },
  ],
  [
    "explicit continuation overrides policy",
    { kind: "continue-thread", thread: other },
    state,
    { policy: "always-new" },
    reuse(other),
  ],
  ["always new", request, state, { policy: "always-new" }, launch],
  [
    "one per local day",
    request,
    { ...state, daily: { ...other, localDay: "2026-01-01" }, localDay: "2026-01-01" },
    { policy: "one-per-day" },
    reuse(other),
  ],
  [
    "new local day",
    request,
    { ...state, daily: { ...other, localDay: "2026-01-01" }, localDay: "2026-01-02" },
    { policy: "one-per-day" },
    launch,
  ],
  [
    "pinned thread",
    request,
    { ...state, pinned: other },
    { policy: "pinned", pinnedThreadId: "other" },
    reuse(other),
  ],
  [
    "stale pin projection",
    request,
    { ...state, pinned: other },
    { policy: "pinned", pinnedThreadId: "removed" },
    launch,
  ],
  ["follow T3", request, { ...state, mostRecent: other }, { policy: "follow-t3" }, reuse(other)],
])("%s", (_name, intent, context, policy, expected) => {
  expect(deriveThreadTarget(intent, context, policy)).toEqual(expected);
});
