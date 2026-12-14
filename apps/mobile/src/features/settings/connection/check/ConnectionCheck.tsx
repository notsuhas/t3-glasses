import { useRef, useState } from "react";

import type { IT3Client } from "@repo/t3-client";

import { useTranslation } from "../../../../i18n/setup.ts";
import { now } from "../../../../platform/clock.ts";
import { useT3 } from "../../../../state/t3/context.ts";
import { haptics } from "../../../../ui/motion/haptics.ts";
import { Button } from "../../../../ui/primitives/Button.tsx";
import { PairStatus } from "../PairStatus.tsx";

type TResult = { phase: "success"; latency: number } | { phase: "checking" | "failed" };

interface ITest {
  api: IT3Client;
  result: TResult;
}

async function measure(api: IT3Client): Promise<TResult> {
  const start = now();

  try {
    await api.getConfig();

    return { phase: "success", latency: now() - start };
  } catch {
    return { phase: "failed" };
  }
}

export function ConnectionCheck() {
  const { t } = useTranslation();
  const { api, refresh, status } = useT3();
  const [test, setTest] = useState<ITest>();
  const running = useRef<IT3Client | undefined>(undefined);
  const result = test?.api === api ? test?.result : undefined;
  const checking = result?.phase === "checking" || status === "connecting";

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

    if (outcome.phase === "success") haptics.runFinished();
    else haptics.runFailed();
  }

  return (
    <>
      <Button
        label={t("connection.testConnection")}
        tone="soft"
        disabled={checking}
        onPress={() => void check()}
      />

      {checking && <PairStatus tone="progress" message={t("connection.testInProgress")} />}

      {result?.phase === "success" && (
        <PairStatus
          tone="success"
          message={t("connection.testSucceeded", { latency: result.latency })}
        />
      )}

      {result?.phase === "failed" && <PairStatus tone="error" message={t("connection.failed")} />}
    </>
  );
}
