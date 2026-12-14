import { AppError } from "@repo/core/errors";
import type { IBrainAdapter, IDispatchReceipt, IDispatchRequest } from "@repo/core/slots";
import type { IT3Client, IT3Timers, TDispatchMode } from "@repo/t3-client";

import { waitForRun } from "./run.ts";

const OPTION = {
  id: "t3",
  label: "T3",
  latency: "slow",
  data: "home",
  cost: "free",
  offline: false,
} satisfies ReturnType<IBrainAdapter["describe"]>;

const LOOK_FILENAME = "look";
const DEFAULT_TITLE = "Voice request";
const TITLE_LENGTH = 80;

interface IT3BrainOptions {
  client: Pick<
    IT3Client,
    "launchThread" | "dispatchMessage" | "uploadAttachment" | "subscribeThread"
  >;
  launch: Pick<
    Parameters<IT3Client["launchThread"]>[0],
    "modelSelection" | "runtimeMode" | "interactionMode" | "workspaceStrategy"
  >;
  timers: IT3Timers;
}

export function createT3BrainAdapter(options: IT3BrainOptions): IBrainAdapter {
  return {
    describe: () => OPTION,
    dispatch: (request, signal) => dispatch(options, request, signal),
  };
}

async function dispatch(
  options: IT3BrainOptions,
  request: IDispatchRequest,
  signal: AbortSignal,
): Promise<IDispatchReceipt> {
  const { client, launch, timers } = options;
  const { target, text, frame } = request;

  signal.throwIfAborted();

  const attachments = frame
    ? [
        await client.uploadAttachment({
          type: "image",
          name: LOOK_FILENAME,
          mimeType: frame.mimeType,
          bytes: frame.bytes,
        }),
      ]
    : [];

  signal.throwIfAborted();

  if (target.kind === "new") {
    const { threadId } = await client.launchThread({
      ...launch,
      projectId: target.projectId,
      title: text.trim().slice(0, TITLE_LENGTH) || DEFAULT_TITLE,
      initialMessage: { text, attachments },
    });

    signal.throwIfAborted();

    return {
      threadId,
      runId: await waitForRun({ client, threadId, timers, signal }),
    };
  }

  const mode: TDispatchMode =
    target.mode === "steer_active"
      ? { type: target.mode, targetRunId: target.runId }
      : { type: target.mode };

  const { messageId } = await client.dispatchMessage({
    threadId: target.threadId,
    text,
    mode,
    attachments,
  });

  signal.throwIfAborted();

  if (!messageId)
    throw new AppError("t3_protocol_mismatch", "T3 did not identify the dispatched message");

  return {
    threadId: target.threadId,
    runId:
      target.mode === "steer_active"
        ? target.runId
        : await waitForRun({ client, threadId: target.threadId, messageId, timers, signal }),
  };
}
