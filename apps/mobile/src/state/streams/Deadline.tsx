import { useEffect } from "react";

import type { IT3Client } from "@repo/t3-client";

import { now, schedule } from "../../platform/clock.ts";
import { notifyError } from "./announce.ts";

interface IDeadline {
  api: IT3Client;
  threadId: string;
  requestId: string;
  expires: number;
}

export function Deadline(props: IDeadline) {
  const { api, threadId, requestId, expires } = props;

  useEffect(() => {
    if (!Number.isFinite(expires)) return;

    return schedule(
      () => {
        void api.respondToRequest({ threadId, requestId, decision: "decline" }).catch(notifyError);
      },
      Math.max(0, expires - now()),
    );
  }, [api, threadId, requestId, expires]);

  return null;
}
