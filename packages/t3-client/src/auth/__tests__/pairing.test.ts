import { expect, test } from "bun:test";

import type { IHttpRequest, TFetch } from "../../connection/socket.ts";
import { exchangePairingCredential, parsePairingUrl } from "../pairing.ts";

test.each([
  ["https://t3.example:3773/#token=abc", { baseUrl: "https://t3.example:3773", credential: "abc" }],
  [
    "http://100.64.0.1:3773/pair?token=a%2Bb",
    { baseUrl: "http://100.64.0.1:3773", credential: "a+b" },
  ],
  [
    `t3code://pair?pairingUrl=${encodeURIComponent("https://t3.example/#token=xyz")}`,
    { baseUrl: "https://t3.example", credential: "xyz" },
  ],
])("parses %s", (link, target) => {
  expect(parsePairingUrl(link)).toEqual(target);
});

test("a link without a token is unauthorized", () => {
  expect(() => parsePairingUrl("https://t3.example/")).toThrow(
    expect.objectContaining({ code: "t3_unauthorized" }),
  );
});

test("exchanges the pairing code for a bearer token", async () => {
  const requests: { url: string; init: IHttpRequest }[] = [];

  const fetch: TFetch = (url, init) => {
    requests.push({ url, init });

    const body = {
      access_token: "bearer-1",
      issued_token_type: "x",
      token_type: "Bearer",
      expires_in: 2_592_000,
      scope: "orchestration:read",
    };

    return Promise.resolve({ status: 200, json: () => Promise.resolve(body) });
  };

  const session = await exchangePairingCredential({
    baseUrl: "https://t3.example/",
    credential: "abc",
    fetch,
    clientLabel: "Jarvis",
  });

  expect(session).toEqual({
    baseUrl: "https://t3.example",
    token: "bearer-1",
    expiresInSeconds: 2_592_000,
    scope: "orchestration:read",
  });

  expect(requests[0]?.url).toBe("https://t3.example/oauth/token");
  expect(String(requests[0]?.init.body)).toContain("subject_token=abc");

  expect(String(requests[0]?.init.body)).toContain(
    "grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Atoken-exchange",
  );
});
