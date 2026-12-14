import { describe, expect, test } from "bun:test";

import {
  createT3Client,
  type IT3Timers,
  type TFetch,
  type TShellItem,
  type TSocketFactory,
} from "@repo/t3-client";

const url = process.env.T3_URL;

const token = process.env.T3_TOKEN;

const LIVE_TIMEOUT_MS = 20_000;

const bunSocket: TSocketFactory = (address, handlers) => {
  const socket = new WebSocket(address);

  socket.onopen = () => handlers.onOpen();
  socket.onmessage = (event) => handlers.onMessage(String(event.data));
  socket.onclose = (event) => handlers.onClose({ code: event.code });

  return { send: (data) => socket.send(data), close: () => socket.close() };
};

const realTimers: IT3Timers = {
  schedule: (callback, ms) => {
    const handle = setTimeout(callback, ms);

    return () => clearTimeout(handle);
  },
};

const bunFetch: TFetch = (address, init) => fetch(address, init);

// Read-only against your own T3: set T3_URL and T3_TOKEN to run it.
describe.skipIf(!url || !token)("live T3", () => {
  test(
    "reads config, the shell snapshot and searches",
    async () => {
      const client = createT3Client({
        baseUrl: url ?? "",
        token: token ?? "",
        socket: bunSocket,
        fetch: bunFetch,
        timers: realTimers,
        createId: () => crypto.randomUUID(),
      });

      const config = await client.getConfig();

      expect(config.environment.serverVersion.length).toBeGreaterThan(0);

      const snapshot = await new Promise<TShellItem>((resolve, reject) => {
        const subscription = client.subscribeShell({
          onItem: (item) => {
            if (item.kind !== "snapshot") return;

            subscription.close();
            resolve(item);
          },
          onError: reject,
        });
      });

      expect(snapshot.kind).toBe("snapshot");
      expect(Array.isArray(await client.searchThreads({ query: "the" }))).toBe(true);
      client.close();
    },
    LIVE_TIMEOUT_MS,
  );
});
