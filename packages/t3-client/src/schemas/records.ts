import { z } from "zod";

import { knownOrUnknown, modelSelection, nullableString, runtimeMode } from "./tolerant.ts";

export const RUN_STATUSES = [
  "preparing",
  "queued",
  "starting",
  "running",
  "waiting",
  "completed",
  "interrupted",
  "failed",
  "cancelled",
  "rolled_back",
] as const;

export const run = z.object({
  id: z.string(),
  threadId: z.string(),
  status: knownOrUnknown(RUN_STATUSES),
  userMessageId: z.string(),
  requestedAt: z.string(),
  startedAt: nullableString,
  completedAt: nullableString,
});

export type TRun = z.infer<typeof run>;

export const runtimeRequest = z.object({
  id: z.string(),
  kind: z.string(),
  status: knownOrUnknown(["pending", "resolved", "expired", "cancelled"]),
  createdAt: z.string(),
});

export type TRuntimeRequest = z.infer<typeof runtimeRequest>;

export const message = z.object({
  id: z.string(),
  threadId: z.string(),
  runId: nullableString,
  role: knownOrUnknown(["user", "assistant", "system"]),
  text: z.string(),
  streaming: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type TMessage = z.infer<typeof message>;

export const threadRecord = z.object({
  id: z.string(),
  title: z.string(),
  modelSelection,
  runtimeMode,
});
