export interface ISocketHandlers {
  onOpen: () => void;
  onMessage: (data: string) => void;
  onClose: (info: ISocketClose) => void;
}

export interface ISocketClose {
  code?: number;
  // HTTP status of a refused upgrade, when the platform socket exposes it.
  status?: number;
}

export interface IT3Socket {
  send: (data: string) => void;
  close: () => void;
}

export type TSocketFactory = (url: string, handlers: ISocketHandlers) => IT3Socket;

export interface IHttpRequest {
  method: "GET" | "POST";
  headers?: Record<string, string>;
  body?: string | Uint8Array;
}

export interface IHttpResponse {
  status: number;
  json: () => Promise<unknown>;
}

export type TFetch = (url: string, init: IHttpRequest) => Promise<IHttpResponse>;

export interface IT3Timers {
  // Returns a cancel function.
  schedule: (callback: () => void, ms: number) => () => void;
}
