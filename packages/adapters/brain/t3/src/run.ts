import { AppError } from "@repo/core/errors";
import type { IT3Client, IT3Timers, TRun, TThreadItem } from "@repo/t3-client";

const RUN_RECEIPT_TIMEOUT_MS = 15_000;

interface IRunLookup {
  client: Pick<IT3Client, "subscribeThread">;
  threadId: string;
  messageId?: string;
  signal: AbortSignal;
  timers: IT3Timers;
}

export async function waitForRun(input: IRunLookup): Promise<string> {
  const { client, threadId, messageId, signal, timers } = input;

  signal.throwIfAborted();

  const pending = Promise.withResolvers<string>();
  const onAbort = () => pending.reject(signal.reason);

  const cancel = timers.schedule(
    () =>
      pending.reject(
        new AppError("t3_unreachable", "T3 accepted the request but did not identify its run"),
      ),
    RUN_RECEIPT_TIMEOUT_MS,
  );

  signal.addEventListener("abort", onAbort, { once: true });

  try {
    const subscription = client.subscribeThread(threadId, {
      onItem: (item) => {
        const run = requestRun(item, messageId);

        if (run) pending.resolve(run.id);
      },
      onError: pending.reject,
    });

    try {
      return await pending.promise;
    } finally {
      subscription.close();
    }
  } finally {
    signal.removeEventListener("abort", onAbort);
    cancel();
  }
}

function requestRun(item: TThreadItem, messageId: string | undefined): TRun | undefined {
  if (item.kind === "run") {
    return messageId === undefined || item.run.userMessageId === messageId ? item.run : undefined;
  }

  if (item.kind !== "snapshot") return;

  const { runs } = item.projection;

  if (messageId !== undefined) return runs.find((run) => run.userMessageId === messageId);

  // Launch returns no message ID; the initial message owns the new thread's first run.
  return runs.reduce<TRun | undefined>(
    (first, run) => (first === undefined || run.requestedAt < first.requestedAt ? run : first),
    undefined,
  );
}
