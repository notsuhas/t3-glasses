import type { ISelection } from "../picker/model.ts";

export interface IThread extends ISelection {
  id: string;
  title: string;
  short?: string;
  project: string;
  group: "today" | "yesterday" | "earlier";
  duration: string;
  time: string;
  status: "running" | "done" | "needsApproval" | "cancelled" | "denied" | "failed" | "idle";
  runId?: string;
  request?: { id: string; kind: string; createdAt: string };
  updatedAtMs?: number;
  prompt: string;
  summary: string;
  snippet?: string;
  pending?: ISelection | undefined;
  turns?: { message: string; attachment: boolean }[];
  attachment?: boolean;
  decision?: "approve" | "alwaysForThisThread" | "deny";
  deadline?: number;
}

export function selectModel(thread: IThread, selection: ISelection, interrupt = false): IThread {
  if (thread.status === "running" && !interrupt) return { ...thread, pending: selection };

  return {
    ...thread,
    ...selection,
    pending: undefined,
    status: interrupt ? "cancelled" : thread.status,
  };
}

export function finish(thread: IThread, status: "done" | "cancelled", summary: string): IThread {
  return { ...thread, ...thread.pending, pending: undefined, status, summary };
}
