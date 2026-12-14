import { createRpcSession, type IRpcSession } from "../protocol/session.ts";
import type { ISocketClose, IT3Timers, TSocketFactory } from "../transport/socket.ts";

interface IOpenSocket {
  url: string;
  socket: TSocketFactory;
  timers: IT3Timers;
  isCurrent: () => boolean;
  onSession: (session: IRpcSession) => void;
  onLost: (opened: boolean, info: ISocketClose) => void;
}

// Opens one socket and starts an RPC session on it; returns a close function.
export function openSocket(options: IOpenSocket): () => void {
  const { url, socket, timers, isCurrent, onSession, onLost } = options;

  let opened = false;
  let session: IRpcSession | undefined;

  const handle = socket(url, {
    onOpen: () => {
      if (!isCurrent()) return;

      opened = true;

      session = createRpcSession({
        send: (text) => handle.send(text),
        timers,
        onDead: () => {
          handle.close();
          onLost(true, {});
        },
      });

      onSession(session);
    },
    onMessage: (data) => {
      if (isCurrent()) session?.receive(data);
    },
    onClose: (info) => onLost(opened, info),
  });

  return () => handle.close();
}
