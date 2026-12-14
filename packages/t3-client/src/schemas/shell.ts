import { z } from "zod";

import { RUN_STATUSES } from "./records.ts";
import {
  ignoredItem,
  knownOrUnknown,
  modelSelection,
  nullableString,
  runtimeMode,
  tolerantArray,
} from "./tolerant.ts";

const project = z.object({
  id: z.string(),
  title: z.string(),
  defaultModelSelection: modelSelection.nullable().catch(null),
});

export type TProject = z.infer<typeof project>;

const pendingRequest = z.object({ id: z.string(), kind: z.string(), createdAt: z.string() });

const latestMessage = z.object({
  id: z.string(),
  role: z.string(),
  text: z.string(),
  updatedAt: z.string(),
});

const threadRow = z.object({
  id: z.string(),
  projectId: z.string(),
  title: z.string(),
  modelSelection,
  runtimeMode,
  status: knownOrUnknown(["idle", ...RUN_STATUSES]),
  activeRunId: nullableString,
  latestRunId: nullableString,
  latestRunCompletedAt: nullableString,
  pendingRuntimeRequest: pendingRequest.nullable().catch(null),
  latestVisibleMessage: latestMessage.nullable().catch(null),
  latestUserMessageAt: nullableString,
  archivedAt: nullableString,
  updatedAt: z.string(),
});

export type TThreadRow = z.infer<typeof threadRow>;

const location = knownOrUnknown(["active", "archive"]);

const shellItem = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("snapshot"),
    snapshot: z.object({
      snapshotSequence: z.number(),
      projects: tolerantArray(project),
      threads: tolerantArray(threadRow),
      archivedThreads: tolerantArray(threadRow),
    }),
  }),
  z.object({ kind: z.literal("synchronized") }),
  z.object({ kind: z.literal("project.updated"), sequence: z.number(), project }),
  z.object({ kind: z.literal("project.removed"), sequence: z.number(), projectId: z.string() }),
  z.object({
    kind: z.literal("thread.updated"),
    sequence: z.number(),
    location,
    thread: threadRow,
  }),
  z.object({
    kind: z.literal("thread.removed"),
    sequence: z.number(),
    location,
    threadId: z.string(),
  }),
]);

export type TShellItem = z.infer<typeof shellItem> | { kind: "ignored"; sequence?: number };

export function parseShellItem(value: unknown): TShellItem {
  const parsed = shellItem.safeParse(value);

  return parsed.success ? parsed.data : ignoredItem(value);
}

export function shellSequence(item: TShellItem): number | undefined {
  if (item.kind === "snapshot") return item.snapshot.snapshotSequence;

  return "sequence" in item ? item.sequence : undefined;
}
