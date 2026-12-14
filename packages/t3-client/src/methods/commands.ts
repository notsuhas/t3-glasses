import { COMMAND, CREATION_SOURCE, RPC } from "../protocol/constants.ts";
import { isSelectionBusy, unwrap } from "../schemas/failure.ts";
import { dispatchResult, launchResult } from "../schemas/results.ts";
import type { TModelSelection, TRuntimeMode } from "../schemas/tolerant.ts";
import type { IChatAttachment } from "./attachments.ts";
import type { IRpcContext } from "./context.ts";

export type TWorkspaceStrategy =
  | { type: "root" }
  | { type: "worktree"; baseRef: string; branch?: string; startFromOrigin?: boolean };

export interface ILaunchThread {
  projectId: string;
  title: string;
  modelSelection: TModelSelection;
  runtimeMode: TRuntimeMode;
  interactionMode?: "default" | "plan";
  workspaceStrategy?: TWorkspaceStrategy;
  initialMessage?: { text: string; attachments?: IChatAttachment[] };
}

export type TDispatchMode =
  | { type: "start_immediately" }
  | { type: "queue_after_active" }
  | { type: "steer_active"; targetRunId: string };

export interface IDispatchMessage {
  threadId: string;
  text: string;
  mode: TDispatchMode;
  attachments?: IChatAttachment[];
}

export type TApprovalDecision = "accept" | "acceptForSession" | "decline" | "cancel";

export type TModelSwitch = { kind: "switched"; sequence: number } | { kind: "busy" };

export async function launchThread(context: IRpcContext, input: ILaunchThread) {
  const { initialMessage, ...rest } = input;

  const payload = {
    commandId: context.createId(),
    creationSource: CREATION_SOURCE,
    interactionMode: "default",
    workspaceStrategy: { type: "root" },
    ...rest,
    ...(initialMessage && {
      initialMessage: {
        messageId: context.createId(),
        text: initialMessage.text,
        attachments: initialMessage.attachments ?? [],
      },
    }),
  };

  return unwrap(await context.call(RPC.launchThread, payload), launchResult, RPC.launchThread);
}

export async function dispatchMessage(context: IRpcContext, input: IDispatchMessage) {
  const messageId = context.createId();

  const outcome = await context.call(RPC.dispatchCommand, {
    type: COMMAND.dispatchMessage,
    commandId: context.createId(),
    threadId: input.threadId,
    messageId,
    text: input.text,
    attachments: input.attachments ?? [],
    dispatchMode: input.mode,
    createdBy: "user",
    creationSource: CREATION_SOURCE,
  });

  return { messageId, ...unwrap(outcome, dispatchResult, COMMAND.dispatchMessage) };
}

export async function interruptRun(
  context: IRpcContext,
  input: { threadId: string; runId: string },
) {
  const outcome = await context.call(RPC.dispatchCommand, {
    type: COMMAND.interruptRun,
    commandId: context.createId(),
    ...input,
  });

  return unwrap(outcome, dispatchResult, COMMAND.interruptRun);
}

export async function respondToRequest(
  context: IRpcContext,
  input: { threadId: string; requestId: string; decision: TApprovalDecision },
) {
  const outcome = await context.call(RPC.dispatchCommand, {
    type: COMMAND.respondToRequest,
    commandId: context.createId(),
    ...input,
  });

  return unwrap(outcome, dispatchResult, COMMAND.respondToRequest);
}

export async function setModelSelection(
  context: IRpcContext,
  input: { threadId: string; modelSelection: TModelSelection },
): Promise<TModelSwitch> {
  const outcome = await context.call(RPC.dispatchCommand, {
    type: COMMAND.setModelSelection,
    commandId: context.createId(),
    ...input,
  });

  if (isSelectionBusy(outcome)) return { kind: "busy" };

  return { kind: "switched", ...unwrap(outcome, dispatchResult, COMMAND.setModelSelection) };
}
