import type { TSettings } from "@repo/core/settings";
import { deriveThreadTarget, type IThreadActivity } from "@repo/core/thread";
import type { TThreadRow } from "@repo/t3-client";

import { day, now, timestamp } from "../../platform/clock.ts";
import type { IShell } from "../streams/shell.ts";

function activity(row: TThreadRow): IThreadActivity {
  const last = row.latestRunCompletedAt ?? row.latestUserMessageAt;

  return {
    threadId: row.id,
    projectId: row.projectId,
    ...(row.activeRunId ? { activeRunId: row.activeRunId } : {}),
    ...(last ? { lastRunActivityAtMs: timestamp(last) } : {}),
  };
}

export function targetFor(
  shell: IShell,
  settings: TSettings,
  id?: string,
  currentId?: string,
  fresh = false,
) {
  const policy = settings.threads;
  const rows = [...shell.threads].sort((a, b) => timestamp(b.updatedAt) - timestamp(a.updatedAt));
  const find = (key?: string) => rows.find((row) => row.id === key);
  const project = settings.brain.project;

  const homeProjectId =
    shell.projects.find((row) => row.id === project || row.title === project)?.id ?? "";

  const current = find(id ?? currentId);
  const pinned = find(policy.pinnedThreadId ?? undefined);
  const daily = rows.find((row) => row.projectId === homeProjectId);
  const nowMs = now();

  if (id && !current) return;

  return deriveThreadTarget(
    id && current
      ? { kind: "continue-thread", thread: activity(current) }
      : fresh
        ? { kind: "new-thread" }
        : { kind: "request" },
    {
      nowMs,
      homeProjectId,
      localDay: day(nowMs),
      ...(current ? { current: activity(current) } : {}),
      ...(pinned ? { pinned: activity(pinned) } : {}),
      ...(rows[0] ? { mostRecent: activity(rows[0]) } : {}),
      ...(daily
        ? { daily: { ...activity(daily), localDay: day(timestamp(daily.updatedAt)) } }
        : {}),
    },
    policy,
  );
}
