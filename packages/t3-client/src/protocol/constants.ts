export const RPC = {
  getConfig: "server.getConfig",
  subscribeShell: "orchestration.subscribeShell",
  subscribeThread: "orchestration.subscribeThread",
  launchThread: "orchestration.launchThread",
  dispatchCommand: "orchestration.dispatchCommand",
  searchThreads: "orchestration.searchThreads",
  createUploadUrl: "attachments.createUploadUrl",
} as const;

export type TRpcTag = (typeof RPC)[keyof typeof RPC];

export const COMMAND = {
  dispatchMessage: "message.dispatch",
  interruptRun: "run.interrupt",
  respondToRequest: "runtime-request.respond",
  setModelSelection: "thread.model-selection.set",
} as const;

export const FRAME = {
  request: "Request",
  ack: "Ack",
  interrupt: "Interrupt",
  ping: "Ping",
  pong: "Pong",
  chunk: "Chunk",
  exit: "Exit",
  defect: "Defect",
} as const;

export const PROTOCOL = {
  version: "2",
  versionParam: "orchestrationProtocol",
  ticketParam: "wsTicket",
  pairingTokenParam: "token",
  wsPath: "/ws",
  ticketPath: "/api/auth/websocket-ticket/rpc",
  legacyTicketPath: "/api/auth/websocket-ticket",
  tokenPath: "/oauth/token",
} as const;

export const CREATION_SOURCE = "mobile";

export const HTTP_STATUS = {
  unauthorized: 401,
  forbidden: 403,
  notFound: 404,
  upgradeRequired: 426,
} as const;

export const TIMING = {
  pingIntervalMs: 5_000,
  requestTimeoutMs: 15_000,
  backoffBaseMs: 500,
  backoffFactor: 1.5,
  backoffMaxMs: 5_000,
} as const;
