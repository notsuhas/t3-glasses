import { useRef } from "react";

import type { TApprovalDecision } from "@repo/t3-client";

import { t } from "../../i18n/setup.ts";
import { notifyError } from "../../state/streams/announce.ts";
import { useT3 } from "../../state/t3/context.ts";
import { saveThread } from "../../state/threads.ts";
import type { IThread } from "../thread/model.ts";

type TDecision = NonNullable<IThread["decision"]>;

const decisions = {
  approve: "accept",
  alwaysForThisThread: "acceptForSession",
  deny: "decline",
} satisfies Record<TDecision, TApprovalDecision>;

export function useRespond(thread?: IThread, done?: () => void) {
  const { api } = useT3();
  const busy = useRef(false);

  return (decision: TDecision) => {
    if (thread?.status !== "needsApproval" || busy.current) return;

    if (thread.request) {
      if (!api) return notifyError();

      busy.current = true;

      void api
        .respondToRequest({
          threadId: thread.id,
          requestId: thread.request.id,
          decision: decisions[decision],
        })
        .then(() => done?.())
        .catch(notifyError)
        .finally(() => {
          busy.current = false;
        });

      return;
    }

    const denied = decision === "deny";

    saveThread({
      ...thread,
      decision,
      status: denied ? "denied" : "running",
      summary: t(
        denied
          ? "approvals.youDeniedThisCommandTheBuildFolder"
          : "approvals.approvedRebuildingTheProject",
      ),
    });

    done?.();
  };
}
