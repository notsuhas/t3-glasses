import { describe, expect, test } from "bun:test";

import { createT3Client, type TConnectionState } from "@repo/t3-client";

import {
  createFakeT3,
  drain,
  FAKE_T3,
  recordSuccess,
  rejection,
  serverConfigValue,
} from "../index.ts";

const GET_CONFIG = "server.getConfig";

describe("connecting", () => {
  test("connects with a fresh ticket and parses config tolerantly", async () => {
    const t3 = createFakeT3();

    t3.server.replay(recordSuccess(GET_CONFIG, serverConfigValue));

    const client = createT3Client(t3.options);
    const config = await client.getConfig();

    expect(t3.server.connections[0]?.url).toBe(
      "wss://t3.test/ws?orchestrationProtocol=2&wsTicket=ticket-1",
    );

    expect(t3.http.calls[0]?.request.headers).toEqual({ authorization: `Bearer ${FAKE_T3.token}` });
    expect(config.environment.serverVersion).toBe("0.1.17-nightly");
    expect(config.providers.map((provider) => provider.status)).toEqual(["ready", "unknown"]);
    expect(config.providers[0]?.models.map((model) => model.slug)).toEqual(["gpt-5.5"]);

    expect(config.providers[0]?.supportedRuntimeModes).toEqual([
      "approval-required",
      "auto",
      "full-access",
    ]);

    client.close();
  });

  test("426 on the /ws probe is a protocol mismatch and stops retrying", async () => {
    const t3 = createFakeT3();
    const states: TConnectionState["kind"][] = [];

    t3.server.refuseNext();
    t3.http.route("GET", FAKE_T3.socketPath, () => ({ status: 426 }));

    const client = createT3Client({ ...t3.options, onState: (state) => states.push(state.kind) });

    expect(await rejection(client.getConfig())).toMatchObject({ code: "t3_protocol_mismatch" });
    await drain();
    expect(states.at(-1)).toBe("failed");
  });

  test("a refused ticket is unauthorized", async () => {
    const t3 = createFakeT3();

    t3.http.route("POST", FAKE_T3.ticketPath, () => ({ status: 401 }));

    const client = createT3Client(t3.options);

    expect(await rejection(client.getConfig())).toMatchObject({ code: "t3_unauthorized" });
    await drain();
    expect(t3.server.connections).toHaveLength(0);
  });
});

describe("timeouts", () => {
  test("a call while T3 is down gives up after the request timeout", async () => {
    const t3 = createFakeT3();

    t3.http.route("POST", FAKE_T3.ticketPath, () => {
      throw new Error("network down");
    });

    const client = createT3Client(t3.options);
    const pending = rejection(client.getConfig());

    await drain();
    t3.timers.advance(15_000);
    expect(await pending).toMatchObject({ code: "t3_unreachable" });
    client.close();
  });

  test("an unanswered request times out as unreachable", async () => {
    const t3 = createFakeT3();
    const client = createT3Client(t3.options);

    t3.server.replay({ tag: GET_CONFIG, frames: [] });

    const pending = rejection(client.getConfig());

    await drain();

    // Step in ping intervals so pongs land between ticks.
    for (let tick = 0; tick < 3; tick += 1) {
      t3.timers.advance(5_000);
      await drain();
    }

    expect(await pending).toMatchObject({ code: "t3_unreachable" });

    expect(t3.server.connections[0]?.received).toContainEqual({
      _tag: "Interrupt",
      requestId: "1",
    });

    client.close();
  });
});

describe("heartbeat", () => {
  test("a server that stops answering pings is reconnected with backoff", async () => {
    const t3 = createFakeT3();
    const states: TConnectionState["kind"][] = [];

    t3.server.replay(recordSuccess(GET_CONFIG, serverConfigValue));

    const client = createT3Client({ ...t3.options, onState: (state) => states.push(state.kind) });

    await client.getConfig();
    t3.server.setSilent(true);
    t3.timers.advance(5_000);
    expect(t3.server.connections[0]?.received.at(-1)).toEqual({ _tag: "Ping" });
    t3.timers.advance(5_000);
    expect(t3.server.connections[0]?.closedByClient).toBe(true);
    expect(states.at(-1)).toBe("waiting");
    t3.timers.advance(500);
    await drain();
    expect(t3.server.connections).toHaveLength(2);
    expect(t3.server.connections[1]?.url).toContain("wsTicket=ticket-2");
    expect(states.at(-1)).toBe("connected");
    client.close();
  });
});
