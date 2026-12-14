import { z } from "zod";

import { assertNever } from "../never.ts";
import { message, run, runtimeRequest, threadRecord } from "./records.ts";
import { ignoredItem, tolerantArray } from "./tolerant.ts";

const THREAD_EVENTS = [
  "thread.model-selection-updated",
  "thread.provider-switched",
  "thread.runtime-mode-updated",
] as const;

const snapshot = z.object({
  kind: z.literal("snapshot"),
  snapshotSequence: z.number(),
  projection: z.object({
    thread: threadRecord,
    runs: tolerantArray(run),
    runtimeRequests: tolerantArray(runtimeRequest),
    messages: tolerantArray(message),
  }),
});

const textDelta = z
  .object({
    kind: z.literal("text-delta"),
    sequence: z.number(),
    target: z.literal("message"),
    id: z.string(),
    offset: z.number(),
    chunk: z.string(),
    done: z.literal(true).optional(),
  })
  .transform((delta) => ({
    kind: "text-delta" as const,
    sequence: delta.sequence,
    messageId: delta.id,
    offset: delta.offset,
    chunk: delta.chunk,
    done: delta.done === true,
  }));

const domainEvent = z.discriminatedUnion("type", [
  z.object({ type: z.enum(["run.created", "run.updated"]), payload: run }),
  z.object({ type: z.literal("runtime-request.updated"), payload: runtimeRequest }),
  z.object({ type: z.literal("message.updated"), payload: message }),
  z.object({ type: z.enum(THREAD_EVENTS), payload: threadRecord }),
]);

const eventItem = z
  .object({ kind: z.literal("event"), sequence: z.number(), event: domainEvent })
  .transform(toItem);

const synchronized = z.object({ kind: z.literal("synchronized") });

const threadItem = z.union([snapshot, synchronized, textDelta, eventItem]);

export type TThreadItem = z.infer<typeof threadItem> | { kind: "ignored"; sequence?: number };

export function parseThreadItem(value: unknown): TThreadItem {
  const parsed = threadItem.safeParse(value);

  return parsed.success ? parsed.data : ignoredItem(value);
}

export function threadSequence(item: TThreadItem): number | undefined {
  if (item.kind === "snapshot") return item.snapshotSequence;

  return "sequence" in item ? item.sequence : undefined;
}

function toItem(item: { sequence: number; event: z.infer<typeof domainEvent> }) {
  const { sequence, event } = item;

  switch (event.type) {
    case "run.created":
    case "run.updated":
      return { kind: "run" as const, sequence, run: event.payload };
    case "runtime-request.updated":
      return { kind: "runtime-request" as const, sequence, request: event.payload };
    case "message.updated":
      return { kind: "message" as const, sequence, message: event.payload };
    case "thread.model-selection-updated":
    case "thread.provider-switched":
    case "thread.runtime-mode-updated":
      return { kind: "thread" as const, sequence, eventType: event.type, thread: event.payload };
    default:
      return assertNever(event);
  }
}
