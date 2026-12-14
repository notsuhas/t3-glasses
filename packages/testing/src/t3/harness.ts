import type { IT3ClientOptions } from "@repo/t3-client";

import type { IClientFrame } from "./connection.ts";
import { createFakeFetch, type IFakeFetch } from "./fetch.ts";
import { createFakeSocketServer, type IFakeSocketServer } from "./server.ts";
import { createManualTimers, type IManualTimers } from "./timers.ts";

export const FAKE_T3 = {
  baseUrl: "https://t3.test",
  token: "token-test",
  ticketPath: "/api/auth/websocket-ticket/rpc",
  socketPath: "/ws",
  ticketExpiresAt: "2026-12-14T11:00:00.000Z",
} as const;

const REQUEST = "Request";

const HTTP_OK = 200;

const HTTP_UNAUTHORIZED = 401;

export interface IFakeT3 {
  server: IFakeSocketServer;
  http: IFakeFetch;
  timers: IManualTimers;
  options: IT3ClientOptions;
  lastRequest: () => IClientFrame | undefined;
}

// A fake T3 with a working ticket endpoint and a /ws probe that answers like a current server.
export function createFakeT3(): IFakeT3 {
  const server = createFakeSocketServer();
  const http = createFakeFetch();
  const timers = createManualTimers();

  let tickets = 0;
  let ids = 0;

  http.route("POST", FAKE_T3.ticketPath, () => {
    tickets += 1;

    return {
      status: HTTP_OK,
      body: { ticket: `ticket-${tickets}`, expiresAt: FAKE_T3.ticketExpiresAt },
    };
  });

  http.route("GET", FAKE_T3.socketPath, () => ({ status: HTTP_UNAUTHORIZED }));

  return {
    server,
    http,
    timers,
    lastRequest: () =>
      server.connections
        .at(-1)
        ?.received.filter((frame) => frame._tag === REQUEST)
        .at(-1),
    options: {
      baseUrl: FAKE_T3.baseUrl,
      token: FAKE_T3.token,
      socket: server.socket,
      fetch: http.fetch,
      timers,
      createId: () => {
        ids += 1;

        return `id-${ids}`;
      },
    },
  };
}

// Lets queued microtasks and fake network hops finish; not a timer.
export function drain(): Promise<void> {
  return new Promise((resolve) => setImmediate(resolve));
}

// Resolves with what the promise rejected with, so tests can match error codes.
export async function rejection(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }

  throw new Error("Expected the promise to reject");
}
