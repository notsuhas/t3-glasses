import { expect, test } from "bun:test";

import { parsePairingUrl } from "@repo/t3-client";

import { pairingAddress, pairingLink } from "../pairing-input.ts";

test("manual pairing uses the entered code even when the pasted address contains an old token", () => {
  const link = pairingLink("  https://t3.example/?token=old#token=stale ", " a+b&c#d ");

  expect(parsePairingUrl(link)).toEqual({ baseUrl: "https://t3.example", credential: "a+b&c#d" });
});

test("invalid pairing details never produce a connection address", () => {
  expect(pairingAddress("https://t3.example/")).toBeUndefined();
  expect(pairingAddress("https://user@t3.example/#token=pairing")).toBeUndefined();
});
