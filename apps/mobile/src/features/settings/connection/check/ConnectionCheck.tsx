import type { TTranslate } from "../../../../i18n/keys.ts";
import { useTranslation } from "../../../../i18n/setup.ts";
import { Button } from "../../../../ui/primitives/Button.tsx";
import { PairStatus } from "../PairStatus.tsx";
import { useConnectionCheck } from "./check-connection.ts";

function feedback(result: ReturnType<typeof useConnectionCheck>["result"], t: TTranslate) {
  if (result.phase === "success")
    return (
      <PairStatus
        tone="success"
        message={t("connection.testSucceeded", { latency: result.latency })}
      />
    );

  if (result.phase === "checking")
    return <PairStatus tone="progress" message={t("connection.testInProgress")} />;

  if (result.phase === "failed")
    return <PairStatus tone="error" message={t("connection.failed")} />;

  return null;
}

export function ConnectionCheck() {
  const { t } = useTranslation();
  const { result, check, connecting } = useConnectionCheck();
  const checking = connecting || result.phase === "checking";

  return (
    <>
      <Button
        label={t("connection.testConnection")}
        tone="soft"
        disabled={checking}
        onPress={() => void check()}
      />

      {feedback(connecting ? { phase: "checking" } : result, t)}
    </>
  );
}
