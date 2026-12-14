import { useEffect, useState } from "react";

import { t } from "../../i18n/setup.ts";
import { now, timestamp, schedule } from "../../platform/clock.ts";
import { useSettings } from "../../state/preferences.ts";
import { saveThread } from "../../state/threads.ts";
import type { IThread } from "../thread/model.ts";

const second = 1000;

export function useCountdown(thread: IThread) {
  const { approvalTimeoutSeconds: timeout, unansweredApprovals: unanswered } = useSettings(
    (state) => state.settings.permissions,
  );

  const [tick, setTick] = useState(now);

  const deadline =
    thread.deadline ??
    (thread.request ? timestamp(thread.request.createdAt) : tick) + timeout * second;

  const remaining = Math.max(0, Math.ceil((deadline - tick) / second));

  useEffect(() => {
    if (thread.status !== "needsApproval") return;

    if (!thread.request && !thread.deadline) {
      saveThread({ ...thread, deadline });

      return;
    }

    if (!remaining) {
      if (!thread.request && unanswered === "decline")
        saveThread({
          ...thread,
          status: "denied",
          summary: t("approvals.automaticallyDeclinedAfterTheApprovalTimeout"),
        });

      return;
    }

    return schedule(() => setTick(now()), second);
  }, [deadline, remaining, thread, unanswered, tick]);

  return remaining;
}
