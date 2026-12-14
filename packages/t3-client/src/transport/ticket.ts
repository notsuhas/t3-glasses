import { z } from "zod";

import { AppError } from "@repo/core/errors";

import { HTTP_STATUS, PROTOCOL } from "../protocol/constants.ts";
import { bearer, errorForStatus, isOk, sendHttp } from "./http.ts";
import type { TFetch } from "./socket.ts";
import { httpUrl, probeUrl } from "./urls.ts";

const ticketResult = z.object({ ticket: z.string().min(1) });

interface ITicketRequest {
  baseUrl: string;
  token: string;
  fetch: TFetch;
}

export async function mintTicket(request: ITicketRequest): Promise<string> {
  const { baseUrl, token, fetch } = request;

  let response = await sendHttp(fetch, httpUrl(baseUrl, PROTOCOL.ticketPath), {
    method: "POST",
    headers: bearer(token),
  });

  // Servers older than ticket audiences only have the bare path.
  if (response.status === HTTP_STATUS.notFound)
    response = await sendHttp(fetch, httpUrl(baseUrl, PROTOCOL.legacyTicketPath), {
      method: "POST",
      headers: bearer(token),
    });

  if (!isOk(response)) throw errorForStatus(response.status, "the session");

  const parsed = ticketResult.safeParse(await response.json());

  if (!parsed.success)
    throw new AppError("t3_protocol_mismatch", "T3 sent an unreadable socket ticket");

  return parsed.data.ticket;
}

// Browsers and React Native hide the status of a refused upgrade, so ask over plain HTTP.
export async function protocolMismatched(baseUrl: string, fetch: TFetch): Promise<boolean> {
  try {
    const response = await fetch(probeUrl(baseUrl), { method: "GET" });

    return response.status === HTTP_STATUS.upgradeRequired;
  } catch {
    return false;
  }
}
