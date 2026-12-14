import type { IT3Client, TThreadRow } from "@repo/t3-client";

import { timestamp } from "../../platform/clock.ts";
import { useSettings } from "../preferences.ts";
import { Deadline } from "./Deadline.tsx";

interface IApprovalTimeouts {
  api: IT3Client;
  threads: TThreadRow[];
}

const second = 1000;

export function ApprovalTimeouts(props: IApprovalTimeouts) {
  const { api, threads } = props;

  const { unansweredApprovals, approvalTimeoutSeconds } = useSettings(
    (state) => state.settings.permissions,
  );

  if (unansweredApprovals !== "decline") return null;

  return threads.map(
    ({ id, pendingRuntimeRequest: request }) =>
      request && (
        <Deadline
          key={id}
          api={api}
          threadId={id}
          requestId={request.id}
          expires={timestamp(request.createdAt) + approvalTimeoutSeconds * second}
        />
      ),
  );
}
