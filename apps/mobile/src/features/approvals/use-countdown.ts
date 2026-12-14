import { useEffect, useState } from "react";
import {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { t } from "../../i18n/setup.ts";
import { now, timestamp, schedule } from "../../platform/clock.ts";
import { useSettings } from "../../state/preferences.ts";
import { saveThread } from "../../state/threads.ts";
import type { IThread } from "../thread/model.ts";

const second = 1000;

export function useCountdown(thread: IThread) {
  const timeout = useSettings((state) => state.settings.permissions.approvalTimeoutSeconds);

  const decline = useSettings(
    (state) => state.settings.permissions.unansweredApprovals === "decline",
  );

  const [opened] = useState(now);
  const duration = timeout * second;
  const started = thread.request ? timestamp(thread.request.createdAt) : opened;
  const deadline = thread.deadline ?? started + duration;
  const [expiredAt, expire] = useState(opened);
  const expired = expiredAt >= deadline || !Number.isFinite(deadline);
  const remaining = useSharedValue(expired ? 0 : Math.max(0, deadline - opened));

  useEffect(() => {
    if (thread.request || thread.status !== "needsApproval") return;

    if (expired && decline) {
      saveThread({
        ...thread,
        status: "denied",
        summary: t("approvals.automaticallyDeclinedAfterTheApprovalTimeout"),
      });
    } else if (thread.deadline === undefined) saveThread({ ...thread, deadline });
  }, [thread, deadline, expired, decline]);

  useEffect(() => {
    if (expired) return;

    const ms = Math.max(0, deadline - now());

    remaining.set(ms);

    // The clock must keep time under Reduce Motion even when the moving fill is hidden.
    remaining.set(
      withTiming(0, { duration: ms, easing: Easing.linear, reduceMotion: ReduceMotion.Never }),
    );

    const stop = schedule(() => expire(deadline), ms);

    return () => {
      cancelAnimation(remaining);
      stop();
    };
  }, [deadline, remaining, expired]);

  return { remaining, duration, expired, decline };
}
