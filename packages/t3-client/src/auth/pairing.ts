import { z } from "zod";

import { AppError } from "@repo/core/errors";

import { errorForStatus, isOk, sendHttp } from "../connection/http.ts";
import type { TFetch } from "../connection/socket.ts";
import { httpUrl, originOf } from "../connection/urls.ts";
import { PROTOCOL } from "../protocol/constants.ts";

const APP_LINK = /^t3code(?:-[a-z]+)?:\/\/pair\?/iu;

const APP_LINK_PARAM = "pairingUrl";

const HTTP_CLIENT_ERROR = 400;

const HTTP_SERVER_ERROR = 500;

const TOKEN_EXCHANGE = {
  grant_type: "urn:ietf:params:oauth:grant-type:token-exchange",
  subject_token_type: "urn:t3:params:oauth:token-type:environment-bootstrap",
  requested_token_type: "urn:ietf:params:oauth:token-type:access_token",
  client_device_type: "mobile",
} as const;

const accessToken = z.object({
  access_token: z.string().min(1),
  token_type: z.literal("Bearer"),
  expires_in: z.number(),
  scope: z.string(),
});

export interface IPairingTarget {
  baseUrl: string;
  credential: string;
}

export interface IPairingExchange extends IPairingTarget {
  fetch: TFetch;
  clientLabel: string;
}

export interface IPairedSession {
  baseUrl: string;
  token: string;
  expiresInSeconds: number;
  scope: string;
}

// Accepts `https://host/#token=…`, `?token=…` or a `t3code://pair?pairingUrl=…` app link.
export function parsePairingUrl(link: string): IPairingTarget {
  const trimmed = link.trim();

  const url = APP_LINK.test(trimmed)
    ? (readParam(afterFirst(trimmed, "?"), APP_LINK_PARAM) ?? "")
    : trimmed;

  const credential =
    readParam(afterFirst(url, "#"), PROTOCOL.pairingTokenParam) ??
    readParam(afterFirst(url, "?").split("#")[0] ?? "", PROTOCOL.pairingTokenParam);

  if (!credential) throw new AppError("t3_unauthorized", "Pairing link has no token");

  return { baseUrl: originOf(url), credential };
}

export async function exchangePairingCredential(
  exchange: IPairingExchange,
): Promise<IPairedSession> {
  const { baseUrl, credential, fetch, clientLabel } = exchange;

  const body = formEncode({
    ...TOKEN_EXCHANGE,
    subject_token: credential,
    client_label: clientLabel,
  });

  const response = await sendHttp(fetch, httpUrl(baseUrl, PROTOCOL.tokenPath), {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body,
  });

  if (response.status >= HTTP_CLIENT_ERROR && response.status < HTTP_SERVER_ERROR)
    throw new AppError("t3_unauthorized", `T3 refused the pairing code (${response.status})`);

  if (!isOk(response)) throw errorForStatus(response.status, "the pairing code");

  const parsed = accessToken.safeParse(await response.json());

  if (!parsed.success)
    throw new AppError("t3_protocol_mismatch", "T3 sent an unreadable access token");

  return {
    baseUrl: originOf(baseUrl),
    token: parsed.data.access_token,
    expiresInSeconds: parsed.data.expires_in,
    scope: parsed.data.scope,
  };
}

function afterFirst(text: string, separator: string): string {
  const index = text.indexOf(separator);

  return index < 0 ? "" : text.slice(index + 1);
}

// Hand-rolled because React Native's URLSearchParams lacks get().
function readParam(query: string, name: string): string | undefined {
  for (const pair of query.split("&")) {
    const split = pair.indexOf("=");
    const key = split < 0 ? pair : pair.slice(0, split);

    if (decode(key) !== name) continue;

    const value = decode(split < 0 ? "" : pair.slice(split + 1)).trim();

    return value ? value : undefined;
  }

  return undefined;
}

function formEncode(fields: Record<string, string>): string {
  return Object.entries(fields)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join("&");
}

function decode(text: string): string {
  return decodeURIComponent(text.replaceAll("+", " "));
}
