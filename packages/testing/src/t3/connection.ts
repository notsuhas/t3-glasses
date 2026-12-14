import type { ISocketClose, ISocketHandlers, IT3Socket } from "@repo/t3-client";

import { RECORDED_TAG, type TRecordedFrame } from "./recording.ts";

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

export interface IServerState {
  recordings: Map<string, TRecordedFrame[][]>;
  connections: IFakeConnection[];
  unsupplied: string[];
  silent: boolean;
  refusal: ISocketClose | undefined;
}

interface ILink {
  server: IServerState;
  handlers: ISocketHandlers;
  streams: Map<string, TRecordedFrame[]>;
  open: boolean;
}

export function connectFake(
  server: IServerState,
  url: string,
  handlers: ISocketHandlers,
): IT3Socket {
  const link: ILink = { server, handlers, streams: new Map(), open: false };

  const connection: IFakeConnection = {
    url,
    received: [],
    push: (frame) => push(link, frame),
    drop: () => {
      link.open = false;
      handlers.onClose({});
    },
    closedByClient: false,
  };

  const refused = server.refusal;

  server.refusal = undefined;
  server.connections.push(connection);

  queueMicrotask(() => {
    if (refused) return handlers.onClose(refused);

    link.open = true;
    handlers.onOpen();
  });

  return {
    send: (text) => receive(link, connection, text),
    close: () => {
      link.open = false;
      connection.closedByClient = true;
    },
  };
}

function receive(link: ILink, connection: IFakeConnection, text: string): void {
  const frame: IClientFrame = JSON.parse(text);

  connection.received.push(frame);

  if (frame._tag === PING && !link.server.silent) push(link, { _tag: "Pong" });

  if (frame._tag === ACK) advance(link, frame.requestId ?? "");

  if (frame._tag === INTERRUPT) link.streams.delete(frame.requestId ?? "");

  if (frame._tag === REQUEST) startRecording(link, frame);
}

function push(link: ILink, frame: unknown): void {
  if (link.open) queueMicrotask(() => link.handlers.onMessage(JSON.stringify(frame)));
}

// Sends frames up to and including the next chunk, then waits for its Ack.
function advance(link: ILink, id: string): void {
  const frames = link.streams.get(id) ?? [];

  for (let frame = frames.shift(); frame; frame = frames.shift()) {
    push(link, { ...frame, requestId: id });

    if (frame._tag === RECORDED_TAG.chunk) return;
  }

  link.streams.delete(id);
}

function startRecording(link: ILink, frame: IClientFrame): void {
  const tag = frame.tag ?? "";
  const id = frame.id ?? "";
  const recorded = link.server.recordings.get(tag)?.shift();

  if (!recorded) {
    link.server.unsupplied.push(tag);

    throw new Error(`Fake T3 has no recording for ${tag}`);
  }

  link.streams.set(id, [...recorded]);
  advance(link, id);
}
