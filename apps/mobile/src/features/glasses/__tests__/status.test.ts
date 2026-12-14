import { expect, test } from "bun:test";

import type { IGlassesDevice } from "@repo/native-glasses";

import { deriveStatus } from "../status.ts";

const connected = {
  deviceId: "connected",
  name: "Office",
  model: "Mock",
  linkState: "connected",
  donState: "unknown",
  hingeState: "unknown",
  chargingState: "unknown",
  thermalLevel: "unknown",
  batteryLevel: 82,
} satisfies IGlassesDevice;

test("an unrelated connected pair never supplies the selected pair's status or battery", () => {
  const chosen = {
    ...connected,
    deviceId: "chosen",
    name: "Travel",
    linkState: "connecting",
    batteryLevel: null,
  } satisfies IGlassesDevice;

  expect(deriveStatus([connected, chosen], "registered", "chosen")).toEqual({
    device: chosen,
    status: "connecting",
  });

  expect(deriveStatus([connected], "registered", "missing")).toEqual({
    device: undefined,
    status: "disconnected",
  });

  expect(deriveStatus([chosen, connected], "registering", null)).toEqual({
    device: connected,
    status: "connected",
  });

  expect(deriveStatus([], "registering", null).status).toBe("pairing");
});
