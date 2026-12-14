import { useRef, useState } from "react";

import type { IT3Client } from "@repo/t3-client";

import { now } from "../../../../platform/clock.ts";
import { useT3 } from "../../../../state/t3/context.ts";
import { haptics } from "../../../../ui/motion/haptics.ts";

type TOutcome = { phase: "success"; latency: number } | { phase: "failed" };

type TResult = { phase: "checking" | "idle" } | TOutcome;

interface ITest {
  api: IT3Client;
  result: TResult;
}

const idle: TResult = { phase: "idle" };

const signal = {
  success: haptics.runFinished,
  failed: haptics.runFailed,
};

async function measure(api: IT3Client): Promise<TOutcome> {
  const start = now();

  try {
    await api.getConfig();

    return { phase: "success", latency: now() - start };
  } catch {
    return { phase: "failed" };
  }
}

export function useConnectionCheck() {
  const { api, refresh, status } = useT3();
  const [test, setTest] = useState<ITest>();
  const running = useRef<IT3Client | undefined>(undefined);
  const result = test && test.api === api ? test.result : idle;

  async function check() {
    if (!api) {
      refresh();

      return;
    }

    if (running.current === api) return;

    running.current = api;
    setTest({ api, result: { phase: "checking" } });

    const outcome = await measure(api);

    if (running.current !== api) return;

    running.current = undefined;
    setTest({ api, result: outcome });
    signal[outcome.phase]();
  }

  return { result, check, connecting: status === "connecting" };
}
