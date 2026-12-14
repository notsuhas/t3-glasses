import type { AppError } from "@repo/core/errors";

import { assertNever } from "../never.ts";
import type { IRpcSession } from "../protocol/session.ts";
import type { ISocketClose } from "../transport/socket.ts";
import { mintTicket, protocolMismatched } from "../transport/ticket.ts";
import { socketUrl } from "../transport/urls.ts";
import { reconnectDelayMs } from "./backoff.ts";
import { openSocket } from "./handshake.ts";
import { isFatal, lossAction, mismatchError } from "./loss.ts";
import type { IConnectionRuntime, TConnectionState } from "./state.ts";

export function setState(runtime: IConnectionRuntime, next: TConnectionState): void {
  runtime.state = next;
  runtime.hooks.onState(next);
}

export function dropSession(runtime: IConnectionRuntime): void {
  runtime.session?.close();
  runtime.session = undefined;
}

export async function connect(runtime: IConnectionRuntime, attempt: number): Promise<void> {
  const { baseUrl, token, fetch } = runtime.options;

  setState(runtime, { kind: "connecting", attempt });

  try {
    const ticket = await mintTicket({ baseUrl, token, fetch });

    if (runtime.state.kind === "connecting") open(runtime, ticket, attempt);
  } catch (error) {
    if (runtime.state.kind !== "connecting") return;

    if (isFatal(error)) fail(runtime, error);
    else retry(runtime, attempt);
  }
}

function open(runtime: IConnectionRuntime, ticket: string, attempt: number): void {
  const { baseUrl, socket, timers } = runtime.options;
  const current = runtime.generation;

  runtime.closeSocket = openSocket({
    url: socketUrl(baseUrl, ticket),
    socket,
    timers,
    isCurrent: () => current === runtime.generation,
    onSession: (session) => attach(runtime, session),
    onLost: (opened, info) => lost(runtime, current, opened, info, attempt),
  });
}

function attach(runtime: IConnectionRuntime, session: IRpcSession): void {
  runtime.session = session;
  setState(runtime, { kind: "connected" });
  runtime.hooks.onSession(session);
  runtime.waiters.resolve(session);
}

function lost(
  runtime: IConnectionRuntime,
  current: number,
  opened: boolean,
  info: ISocketClose,
  attempt: number,
): void {
  if (current !== runtime.generation || runtime.state.kind === "closed") return;

  runtime.generation += 1;
  dropSession(runtime);

  const action = lossAction(info, opened);

  switch (action) {
    case "mismatch":
      return fail(runtime, mismatchError());
    case "retry":
      return retry(runtime, 0);
    case "probe":
      return void probe(runtime, attempt);
    default:
      return assertNever(action);
  }
}

async function probe(runtime: IConnectionRuntime, attempt: number): Promise<void> {
  const mismatched = await protocolMismatched(runtime.options.baseUrl, runtime.options.fetch);

  if (runtime.state.kind === "closed") return;

  if (mismatched) fail(runtime, mismatchError());
  else retry(runtime, attempt);
}

function retry(runtime: IConnectionRuntime, attempt: number): void {
  const delayMs = reconnectDelayMs(attempt);

  setState(runtime, { kind: "waiting", attempt, delayMs });

  runtime.options.timers.schedule(() => {
    if (runtime.state.kind === "waiting") void connect(runtime, attempt + 1);
  }, delayMs);
}

function fail(runtime: IConnectionRuntime, error: AppError): void {
  setState(runtime, { kind: "failed", error });
  runtime.waiters.reject(error);
}
