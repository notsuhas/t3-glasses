import { useLocalSearchParams } from "expo-router";

import { optionLabel, useTranslation } from "../../i18n/setup.ts";
import { useThread } from "../../state/threads.ts";
import { back } from "../../ui/navigation/actions.ts";
import { Sheet } from "../../ui/navigation/Sheet.tsx";
import { Button } from "../../ui/primitives/Button.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors } from "../../ui/theme/tokens.ts";
import { useRespond } from "./respond.ts";

export function Approval() {
  const { t } = useTranslation();

  const { id, requestId } = useLocalSearchParams<{ id: string; requestId?: string }>();
  const thread = useThread(id);

  const respond = useRespond(thread, back);

  if (thread?.status !== "needsApproval" || thread.request?.id !== requestId)
    return (
      <Sheet title={t("approvals.requestClosed")}>
        <Text>{t("approvals.thisRequestIsNoLongerPending")}</Text>
      </Sheet>
    );

  return (
    <Sheet title={t("approvals.allowProvider", { provider: optionLabel(thread.provider) })}>
      {thread.request ? (
        <>
          <Text>
            {t("approvals.request", { kind: thread.request.kind, project: thread.project })}
          </Text>
          <Text>{t("approvals.unavailable")}</Text>
        </>
      ) : (
        <>
          <Text>
            {t("approvals.thisPermanentlyDeletesTheBuildFolderIn", { project: thread.project })}
          </Text>

          <Text kind="code" style={{ padding: 14, borderRadius: 16, backgroundColor: colors.fog }}>
            {t("approvals.rmRfBuild")}
          </Text>

          <Text kind="caption">{t("approvals.sayApproveOrDeny")}</Text>
        </>
      )}

      <Button label={t("common.approve")} onPress={() => respond("approve")} />

      <Button
        label={t(thread.request ? "approvals.session" : "common.alwaysForThisThread")}
        tone="soft"
        onPress={() => respond("alwaysForThisThread")}
      />

      <Button label={t("common.deny")} tone="danger" onPress={() => respond("deny")} />
    </Sheet>
  );
}
