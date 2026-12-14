import type { TSocketFactory } from "@repo/t3-client";

import { connectFake, type IFakeConnection, type IServerState } from "./connection.ts";
import type { IRecordedCall } from "./recording.ts";

export interface IFakeSocketServer {
  socket: TSocketFactory;
  connections: IFakeConnection[];
  replay: (call: IRecordedCall) => void;
  refuseNext: (status?: number) => void;
  setSilent: (silent: boolean) => void;
  unsupplied: string[];
}

// Streams advance one chunk per client Ack, like T3's default ack window.
export function createFakeSocketServer(): IFakeSocketServer {
  const server: IServerState = {
    recordings: new Map(),
    connections: [],
    unsupplied: [],
    silent: false,
    refusal: undefined,
  };

  return {
    socket: (url, handlers) => connectFake(server, url, handlers),
    connections: server.connections,
    replay: (call) => replay(server, call),
    refuseNext: (status) => {
      server.refusal = status === undefined ? {} : { status };
    },
    setSilent: (next) => {
      server.silent = next;
    },
    unsupplied: server.unsupplied,
  };
}

function replay(server: IServerState, call: IRecordedCall): void {
  server.recordings.set(call.tag, [...(server.recordings.get(call.tag) ?? []), call.frames]);
}
