export { exchangePairingCredential, parsePairingUrl, type IPairedSession } from "./auth/pairing.ts";
export { createT3Client, type IT3Client, type IT3ClientOptions } from "./client.ts";

export type { TConnectionState } from "./connection/connection.ts";

export type {
  IHttpRequest,
  IHttpResponse,
  ISocketClose,
  ISocketHandlers,
  IT3Socket,
  IT3Timers,
  TFetch,
  TSocketFactory,
} from "./connection/socket.ts";

export type { IChatAttachment } from "./methods/attachments.ts";
export type { TApprovalDecision, TDispatchMode, TModelSwitch } from "./methods/commands.ts";
export type { IStreamListener, ISubscription } from "./methods/streams.ts";
export type { TProvider, TServerConfig } from "./schemas/config.ts";
export type { TMessage, TRun, TRuntimeRequest } from "./schemas/records.ts";
export type { TSearchMatch } from "./schemas/results.ts";
export type { TProject, TShellItem, TThreadRow } from "./schemas/shell.ts";
export type { TThreadItem } from "./schemas/thread.ts";
export type { TModelSelection, TRuntimeMode } from "./schemas/tolerant.ts";
