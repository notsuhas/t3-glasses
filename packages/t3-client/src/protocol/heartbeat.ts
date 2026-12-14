import type { IT3Timers } from "../transport/socket.ts";
import { TIMING } from "./constants.ts";

interface IHeartbeatOptions {
  timers: IT3Timers;
  ping: () => void;
  isClosed: () => boolean;
  onDead: () => void;
}

interface IHeartbeat {
  heard: () => void;
}

// Pings on an interval; a whole interval without hearing anything means the server is gone.
export function startHeartbeat(options: IHeartbeatOptions): IHeartbeat {
  const { timers, ping, isClosed, onDead } = options;

  let heardSincePing = true;

  const beat = () => {
    if (isClosed()) return;

    if (!heardSincePing) return onDead();

    heardSincePing = false;
    ping();
    timers.schedule(beat, TIMING.pingIntervalMs);
  };

  timers.schedule(beat, TIMING.pingIntervalMs);

  return {
    heard: () => {
      heardSincePing = true;
    },
  };
}
