import type { IT3Timers } from "@repo/t3-client";

interface ITimer {
  at: number;
  callback: () => void;
}

export interface IManualTimers extends IT3Timers {
  advance: (ms: number) => void;
}

// Time only moves when a test calls advance().
export function createManualTimers(): IManualTimers {
  const timers = new Set<ITimer>();

  let now = 0;

  const nextDue = (until: number) =>
    [...timers].filter((timer) => timer.at <= until).sort((a, b) => a.at - b.at)[0];

  return {
    schedule: (callback, ms) => {
      const timer = { at: now + ms, callback };

      timers.add(timer);

      return () => timers.delete(timer);
    },
    advance: (ms) => {
      const target = now + ms;

      for (let timer = nextDue(target); timer; timer = nextDue(target)) {
        now = timer.at;
        timers.delete(timer);
        timer.callback();
      }

      now = target;
    },
  };
}
