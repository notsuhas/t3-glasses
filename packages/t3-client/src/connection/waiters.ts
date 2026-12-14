import { AppError } from "@repo/core/errors";

import { TIMING } from "../protocol/constants.ts";
import type { IRpcSession } from "../protocol/session.ts";
import type { IT3Timers } from "../transport/socket.ts";

interface IWaiter {
  resolve: (session: IRpcSession) => void;
  reject: (error: AppError) => void;
}

export interface IWaiters {
  wait: () => Promise<IRpcSession>;
  resolve: (session: IRpcSession) => void;
  reject: (error: AppError) => void;
}

// Reconnects keep going in the background; a timed-out waiter only gives up itself.
export function createWaiters(timers: IT3Timers): IWaiters {
  let waiters: IWaiter[] = [];

  const flush = (settle: (waiter: IWaiter) => void) => {
    const settled = waiters;

    waiters = [];
    settled.forEach(settle);
  };

  const expire = (waiter: IWaiter) => {
    if (!waiters.includes(waiter)) return;

    waiters = waiters.filter((other) => other !== waiter);
    waiter.reject(new AppError("t3_unreachable", "T3 is not connected"));
  };

  return {
    wait: () =>
      new Promise<IRpcSession>((resolve, reject) => {
        const waiter = { resolve, reject };

        waiters.push(waiter);
        timers.schedule(() => expire(waiter), TIMING.requestTimeoutMs);
      }),
    resolve: (session) => flush((waiter) => waiter.resolve(session)),
    reject: (error) => flush((waiter) => waiter.reject(error)),
  };
}
