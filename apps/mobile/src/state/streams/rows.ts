import type { TThreadRow } from "@repo/t3-client";

import type { IThread } from "../../features/thread/model.ts";
import { day, now, stamp, timestamp } from "../../platform/clock.ts";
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

interface IList {
  ordered: TThreadRow[];
  projects: IShell["projects"];
  date: string;
  items: IThread[];
}

// Shell updates preserve unchanged row objects. Keep their projections across screens.
const views = new WeakMap<TThreadRow, { date: string; item: IThread }>();
const lists = new WeakMap<IShell["threads"], IList>();

function projectRow(row: TThreadRow, project: string, date: string) {
  const cached = views.get(row);

  if (cached?.date === date && cached.item.project === project) return cached.item;

  const item = view(row, project);

  views.set(row, { date, item });

  return item;
}

export function threadRows(shell: IShell) {
  const { projects, threads } = shell;
  const cached = lists.get(threads);
  const date = day(now());

  if (cached?.projects === projects && cached.date === date) return cached.items;

  const names = new Map(projects.map((project) => [project.id, project.title]));

  const ordered =
    cached?.ordered ?? [...threads].sort((a, b) => timestamp(b.updatedAt) - timestamp(a.updatedAt));

  const rows = ordered.map((row) =>
    projectRow(row, names.get(row.projectId) ?? row.projectId, date),
  );

  const items =
    cached && rows.every((row, index) => row === cached.items[index]) ? cached.items : rows;

  lists.set(threads, { ordered, projects, date, items });

  return items;
}
