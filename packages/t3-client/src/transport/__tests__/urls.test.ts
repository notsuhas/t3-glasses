import { expect, test } from "bun:test";

import { reconnectDelayMs } from "../backoff.ts";
import { socketUrl } from "../urls.ts";

test.each([
  [
    "https://t3.example:3773/some/path",
    "wss://t3.example:3773/ws?orchestrationProtocol=2&wsTicket=a%2Fb",
  ],
  ["http://100.64.0.1:3773", "ws://100.64.0.1:3773/ws?orchestrationProtocol=2&wsTicket=a%2Fb"],
])("socket URL for %s", (baseUrl, expected) => {
  expect(socketUrl(baseUrl, "a/b")).toBe(expected);
});

test.each([
  [0, 500],
  [1, 750],
  [4, 2531.25],
  [10, 5000],
])("attempt %i waits %d ms", (attempt, delay) => {
  expect(reconnectDelayMs(attempt)).toBe(delay);
});
