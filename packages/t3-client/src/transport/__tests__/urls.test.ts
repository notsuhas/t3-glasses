import { expect, test } from "bun:test";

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
