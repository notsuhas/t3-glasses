import { randomUUID } from "expo-crypto";

import {
  createT3Client,
  type TFetch,
  type TSocketFactory,
  type TConnectionState,
} from "@repo/t3-client";

import { schedule } from "./clock.ts";

export const request: TFetch = (url, init) => fetch(url, init);

const socket: TSocketFactory = (url, handlers) => {
  const ws = new WebSocket(url);

  ws.onopen = handlers.onOpen;

  ws.onmessage = (event) => {
    if (typeof event.data === "string") handlers.onMessage(event.data);
  };

  ws.onclose = (event) => handlers.onClose(event.code === undefined ? {} : { code: event.code });

  return { send: (data) => ws.send(data), close: () => ws.close() };
};

export function connect(
  baseUrl: string,
  token: string,
  onState: (state: TConnectionState) => void,
) {
  return createT3Client({
    baseUrl,
    token,
    socket,
    fetch: request,
    timers: { schedule },
    createId: randomUUID,
    onState,
  });
}
