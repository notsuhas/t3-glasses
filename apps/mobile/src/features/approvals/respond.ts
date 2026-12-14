import { useRef, useState } from "react";

import type { TApprovalDecision } from "@repo/t3-client";

import { t } from "../../i18n/setup.ts";
import { useT3 } from "../../state/t3/context.ts";
import { saveThread } from "../../state/threads.ts";
import { haptics } from "../../ui/motion/haptics.ts";
import type { IThread } from "../thread/model.ts";

type TDecision = NonNullable<IThread["decision"]>;

type TResponse = "ready" | "approved" | "denied" | "failed" | { sending: TDecision };

const decisions = {
  approve: "accept",
  alwaysForThisThread: "acceptForSession",
  deny: "decline",
} satisfies Record<TDecision, TApprovalDecision>;

function saveDecision(thread: IThread, decision: TDecision) {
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
}

export function useRespond(thread: IThread | undefined) {
  const { api } = useT3();
  const busy = useRef(false);
  const [response, setResponse] = useState<TResponse>("ready");

  function failed() {
    busy.current = false;

    haptics.runFailed();
    setResponse("failed");
  }

  async function respond(decision: TDecision) {
    if (thread?.status !== "needsApproval" || busy.current) return;

    busy.current = true;

    if (thread.request) {
      if (!api) return failed();

      setResponse({ sending: decision });

      try {
        await api.respondToRequest({
          threadId: thread.id,
          requestId: thread.request.id,
          decision: decisions[decision],
        });
      } catch {
        return failed();
      }
    } else saveDecision(thread, decision);

    if (decision === "deny") haptics.destructiveConfirm();
    else haptics.runFinished();

    setResponse(decision === "deny" ? "denied" : "approved");
  }

  return { response, respond };
}
