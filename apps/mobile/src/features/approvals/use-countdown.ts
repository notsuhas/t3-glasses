import { useEffect, useState } from "react";

import { t } from "../../i18n/setup.ts";
import { now } from "../../platform/clock.ts";
import { useSettings } from "../../state/preferences.ts";
import { saveThread } from "../../state/threads.ts";
import type { IThread } from "../thread/model.ts";

const second = 1000;

export function useCountdown(thread: IThread) {
  const { timeout, unanswered } = useSettings((state) => state.values);
  const [tick, setTick] = useState(now);

  const deadline = thread.deadline ?? tick + Number(timeout ?? 60) * second;
  const remaining = Math.max(0, Math.ceil((deadline - tick) / second));

  useEffect(() => {
    if (thread.status !== "needsApproval") return;

    if (!thread.deadline) {
      saveThread({ ...thread, deadline });

      return;
    }

    if (!remaining) {
      if (unanswered === "decline")
        saveThread({
          ...thread,
          status: "denied",
          summary: t("approvals.automaticallyDeclinedAfterTheApprovalTimeout"),
        });

      return;
    }

    const timer = setInterval(() => setTick(now()), second);

    return () => clearInterval(timer);
  }, [deadline, remaining, thread, unanswered]);

  return remaining;
}
