import type { ISocketClose, ISocketHandlers, TSocketFactory } from "@repo/t3-client";

import { RECORDED_TAG, type IRecordedCall, type TRecordedFrame } from "./recording.ts";

const PING = "Ping";

const ACK = "Ack";

const INTERRUPT = "Interrupt";

const REQUEST = "Request";

export interface IClientFrame {
  _tag: string;
  id?: string;
  tag?: string;
  payload?: unknown;
  requestId?: string;
}

export interface IFakeConnection {
  url: string;
  received: IClientFrame[];
  push: (frame: unknown) => void;
  drop: () => void;
  closedByClient: boolean;
}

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
  const recordings = new Map<string, TRecordedFrame[][]>();
  const connections: IFakeConnection[] = [];
  const unsupplied: string[] = [];

  let refusal: ISocketClose | undefined;
  let silent = false;

  const connect = (url: string, handlers: ISocketHandlers) => {
    const streams = new Map<string, TRecordedFrame[]>();

    let open = false;

    const push = (frame: unknown) => {
      if (open) queueMicrotask(() => handlers.onMessage(JSON.stringify(frame)));
    };

    const advance = (id: string) => {
      const frames = streams.get(id) ?? [];

      for (let frame = frames.shift(); frame; frame = frames.shift()) {
        push({ ...frame, requestId: id });

        if (frame._tag === RECORDED_TAG.chunk) return;
      }

      streams.delete(id);
    };

    const onRequest = (frame: IClientFrame) => {
      const tag = frame.tag ?? "";
      const id = frame.id ?? "";
      const recorded = recordings.get(tag)?.shift();

      if (!recorded) {
        unsupplied.push(tag);

        throw new Error(`Fake T3 has no recording for ${tag}`);
      }

      streams.set(id, [...recorded]);
      advance(id);
    };

    const connection: IFakeConnection = {
      url,
      received: [],
      push,
      drop: () => {
        open = false;
        handlers.onClose({});
      },
      closedByClient: false,
    };

    const receive = (text: string) => {
      const frame: IClientFrame = JSON.parse(text);

      connection.received.push(frame);

      if (frame._tag === PING && !silent) push({ _tag: "Pong" });

      if (frame._tag === ACK) advance(frame.requestId ?? "");

      if (frame._tag === INTERRUPT) streams.delete(frame.requestId ?? "");

      if (frame._tag === REQUEST) onRequest(frame);
    };

    const refused = refusal;

    refusal = undefined;
    connections.push(connection);

    queueMicrotask(() => {
      if (refused) return handlers.onClose(refused);

      open = true;
      handlers.onOpen();
    });

    return {
      send: receive,
      close: () => {
        open = false;
        connection.closedByClient = true;
      },
    };
  };

  return {
    socket: connect,
    connections,
    replay: (call) => recordings.set(call.tag, [...(recordings.get(call.tag) ?? []), call.frames]),
    refuseNext: (status) => {
      refusal = status === undefined ? {} : { status };
    },
    setSilent: (next) => {
      silent = next;
    },
    unsupplied,
  };
}
