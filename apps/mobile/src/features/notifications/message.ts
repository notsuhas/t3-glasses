import type { deriveAnnouncement } from "@repo/core/announcement";

import type { TTranslate } from "../../i18n/keys.ts";

type TMessage = Exclude<ReturnType<typeof deriveAnnouncement>, { kind: "none" }>["message"];

export function announcement(message: TMessage, t: TTranslate) {
  switch (message.id) {
    case "summary":
      return message.text;
    case "run-finished":
      return t("notifications.runFinished");
    case "run-failed":
      return t("notifications.runFailed");
    case "needs-approval":
      return message.prompt
        ? t("notifications.approvalPrompt", { prompt: message.prompt })
        : t("notifications.needsApproval");
    default:
      return message satisfies never;
  }
}
