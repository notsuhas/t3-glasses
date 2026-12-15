import { randomUUID } from "expo-crypto";
import { fetch as streamingFetch } from "expo/fetch";

import {
  createT3Client,
  type TFetch,
  type TSocketFactory,
  type TConnectionState,
} from "@repo/t3-client";

import { schedule } from "./clock.ts";

interface ISocketEvents {
  onOpen: () => void;
  onMessage: (data: string | ArrayBuffer) => void;
  onClose: (info: { code?: number }) => void;
}

export const request: TFetch = (url, init) => fetch(url, init);

// Expo's fetch streams response bodies and sends binary bodies, which RN's fetch can't.
export const stream = streamingFetch;

export const timers = { schedule };

type THeaders = { headers: Record<string, string> } | null;

// React Native's WebSocket takes headers as a third argument; the Bun globals in scope don't.
const Socket: new (url: string, protocols: undefined, options: THeaders) => WebSocket = WebSocket;

export function openSocket(url: string, handlers: ISocketEvents, headers?: Record<string, string>) {
  const ws = new Socket(url, undefined, headers ? { headers } : null);

  ws.onopen = handlers.onOpen;

  ws.onmessage = (event) => {
    if (typeof event.data === "string" || event.data instanceof ArrayBuffer)
      handlers.onMessage(event.data);
  };

  ws.onclose = (event) => handlers.onClose(event.code === undefined ? {} : { code: event.code });

  return {
    send: (data: string | Uint8Array) => ws.send(data),
    close: () => ws.close(),
  };
}

export function textSocket(url: string, handlers: Parameters<TSocketFactory>[1]) {
  return openSocket(url, {
    ...handlers,
    onMessage: (data) => {
      if (typeof data === "string") handlers.onMessage(data);
    },
  });
}

export function connect(
  baseUrl: string,
  token: string,
  onState: (state: TConnectionState) => void,
) {
  return createT3Client({
    baseUrl,
    token,
    socket: textSocket,
    fetch: request,
    timers,
    createId: randomUUID,
    onState,
  });
}
