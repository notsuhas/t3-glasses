import { AppError } from "@repo/core/errors";

import { PROTOCOL } from "../protocol/constants.ts";

const ORIGIN = /^(https?|wss?):\/\/([^/?#]+)/iu;

// String-based on purpose: React Native's URL lacks most of searchParams.
export function originOf(baseUrl: string): string {
  const match = ORIGIN.exec(baseUrl.trim());

  if (!match?.[1] || !match[2]) throw new AppError("t3_unreachable", "T3 address is not a URL");

  const scheme = match[1].toLowerCase();
  const secure = scheme === "https" || scheme === "wss";

  return `${secure ? "https" : "http"}://${match[2]}`;
}

export function httpUrl(baseUrl: string, path: string): string {
  return `${originOf(baseUrl)}${path}`;
}

export function socketUrl(baseUrl: string, ticket: string): string {
  const origin = originOf(baseUrl).replace(/^http/u, "ws");
  const query = `${PROTOCOL.versionParam}=${PROTOCOL.version}&${PROTOCOL.ticketParam}=${encodeURIComponent(ticket)}`;

  return `${origin}${PROTOCOL.wsPath}?${query}`;
}

export function probeUrl(baseUrl: string): string {
  return `${httpUrl(baseUrl, PROTOCOL.wsPath)}?${PROTOCOL.versionParam}=${PROTOCOL.version}`;
}
