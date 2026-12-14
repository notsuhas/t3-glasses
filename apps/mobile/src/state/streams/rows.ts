import type { TThreadRow } from "@repo/t3-client";

import type { IThread } from "../../features/thread/model.ts";
import { stamp, timestamp } from "../../platform/clock.ts";
import type { IShell } from "./shell.ts";

const statuses = {
  preparing: "running",
  queued: "running",
  starting: "running",
  running: "running",
  waiting: "running",
  completed: "done",
  cancelled: "cancelled",
  rolled_back: "cancelled",
  interrupted: "cancelled",
  idle: "idle",
  unknown: "idle",
  failed: "failed",
} satisfies Record<TThreadRow["status"], IThread["status"]>;

function rowStatus(row: TThreadRow) {
  if (row.pendingRuntimeRequest) return "needsApproval";

  return row.activeRunId ? "running" : statuses[row.status];
}

function view(row: TThreadRow, project: string): IThread {
  const last = row.latestVisibleMessage;
  const { time, group } = stamp(row.updatedAt);

  return {
    id: row.id,
    project,
    title: row.title,
    provider: row.modelSelection.instanceId,
    model: row.modelSelection.model,
    effort: "",
    group,
    time,
    duration: time,
    status: rowStatus(row),
    prompt: last?.role === "user" ? last.text : "",
    summary: last?.text ?? "",
    updatedAtMs: timestamp(row.updatedAt),
    ...(row.activeRunId ? { runId: row.activeRunId } : {}),
    ...(row.pendingRuntimeRequest ? { request: row.pendingRuntimeRequest } : {}),
  };
}

export function threadRows(shell: IShell) {
  const names = new Map(shell.projects.map((project) => [project.id, project.title]));

  return [...shell.threads]
    .sort((a, b) => timestamp(b.updatedAt) - timestamp(a.updatedAt))
    .map((row) => view(row, names.get(row.projectId) ?? row.projectId));
}
