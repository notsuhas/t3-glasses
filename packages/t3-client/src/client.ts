import { AppError } from "@repo/core/errors";

import { createConnection } from "./connection/connection.ts";
import type { IConnectionOptions, TConnectionState } from "./connection/state.ts";
import {
  type IChatAttachment,
  type IUploadAttachment,
  uploadAttachment,
} from "./methods/attachments.ts";
import {
  dispatchMessage,
  type IDispatchMessage,
  type ILaunchThread,
  interruptRun,
  launchThread,
  respondToRequest,
  setModelSelection,
  type TApprovalDecision,
  type TModelSwitch,
} from "./methods/commands.ts";
import type { IRpcContext } from "./methods/context.ts";
import { getConfig, type ISearchThreads, searchThreads } from "./methods/reads.ts";
import {
  createStreamRegistry,
  type IStreamListener,
  type IStreamRegistry,
  type IStreamSpec,
  type ISubscription,
} from "./methods/streams.ts";
import { shellStream, threadStream } from "./methods/subscriptions.ts";
import type { TServerConfig } from "./schemas/config.ts";
import type { TSearchMatch } from "./schemas/results.ts";
import type { TShellItem } from "./schemas/shell.ts";
import type { TThreadItem } from "./schemas/thread.ts";
import type { TModelSelection } from "./schemas/tolerant.ts";

export interface IT3ClientOptions extends IConnectionOptions {
  createId: () => string;
  onState?: (state: TConnectionState) => void;
}

interface ISequenced {
  sequence: number;
}

export interface IT3Client {
  getConfig: () => Promise<TServerConfig>;
  subscribeShell: (listener: IStreamListener<TShellItem>) => ISubscription;
  subscribeThread: (threadId: string, listener: IStreamListener<TThreadItem>) => ISubscription;
  launchThread: (
    input: ILaunchThread,
  ) => Promise<{ threadId: string; resumed: boolean; sequence?: number | undefined }>;
  dispatchMessage: (input: IDispatchMessage) => Promise<ISequenced & { messageId: string }>;
  interruptRun: (input: { threadId: string; runId: string }) => Promise<ISequenced>;
  respondToRequest: (input: {
    threadId: string;
    requestId: string;
    decision: TApprovalDecision;
  }) => Promise<ISequenced>;
  setModelSelection: (input: {
    threadId: string;
    modelSelection: TModelSelection;
  }) => Promise<TModelSwitch>;
  searchThreads: (input: ISearchThreads) => Promise<TSearchMatch[]>;
  uploadAttachment: (input: IUploadAttachment) => Promise<IChatAttachment>;
  close: () => void;
}

export function createT3Client(options: IT3ClientOptions): IT3Client {
  const streams = createStreamRegistry();

  const connection = createConnection(options, {
    onSession: (session) => streams.attach(session),
    onState: (state) => routeState(state, streams, options.onState),
  });

  const context: IRpcContext = {
    call: async (tag, payload) => (await connection.ready()).request(tag, payload),
    createId: options.createId,
    baseUrl: options.baseUrl,
    fetch: options.fetch,
  };

  // Opening a stream starts the connection; failures reach listeners through streams.fail.
  const subscribe = <T>(spec: IStreamSpec<T>, listener: IStreamListener<T>) => {
    const subscription = streams.open(spec, listener);

    connection.ready().catch(() => {});

    return subscription;
  };

  return {
    getConfig: () => getConfig(context),
    subscribeShell: (listener) => subscribe(shellStream(), listener),
    subscribeThread: (threadId, listener) => subscribe(threadStream(threadId), listener),
    launchThread: (input) => launchThread(context, input),
    dispatchMessage: (input) => dispatchMessage(context, input),
    interruptRun: (input) => interruptRun(context, input),
    respondToRequest: (input) => respondToRequest(context, input),
    setModelSelection: (input) => setModelSelection(context, input),
    searchThreads: (input) => searchThreads(context, input),
    uploadAttachment: (input) => uploadAttachment(context, input),
    close: () => connection.stop(),
  };
}

function routeState(
  state: TConnectionState,
  streams: IStreamRegistry,
  onState: IT3ClientOptions["onState"],
): void {
  if (state.kind === "failed") streams.fail(state.error);

  if (state.kind === "closed") streams.fail(new AppError("t3_unreachable", "T3 client stopped"));

  onState?.(state);
}
