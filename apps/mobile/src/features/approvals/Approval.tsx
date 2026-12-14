import { useLocalSearchParams } from "expo-router";

import { optionLabel, useTranslation } from "../../i18n/setup.ts";
import { saveThread, useThread } from "../../state/threads.ts";
import { back } from "../../ui/navigation/actions.ts";
import { Sheet } from "../../ui/navigation/Sheet.tsx";
import { Button } from "../../ui/primitives/Button.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors } from "../../ui/theme/tokens.ts";
import type { IThread } from "../thread/model.ts";

export function Approval() {
  const { t } = useTranslation();

  const { id } = useLocalSearchParams<{ id: string }>();
  const thread = useThread(id);

  if (thread?.status !== "needsApproval")
    return (
      <Sheet title={t("approvals.requestClosed")}>
        <Text>{t("approvals.thisRequestIsNoLongerPending")}</Text>
      </Sheet>
    );

  function respond(decision: NonNullable<IThread["decision"]>) {
    if (thread?.status !== "needsApproval") return;

    const denied = decision === "deny";

    saveThread({
      ...thread,
      decision,
      status: denied ? "denied" : "running",
      summary: denied
        ? t("approvals.youDeniedThisCommandTheBuildFolder")
        : t("approvals.approvedRebuildingTheProject"),
    });

    back();
  }

  return (
    <Sheet title={t("approvals.allowProvider", { provider: optionLabel(thread.provider) })}>
      <Text>
        {t("approvals.thisPermanentlyDeletesTheBuildFolderIn", { project: thread.project })}
      </Text>

      <Text kind="code" style={{ padding: 14, borderRadius: 16, backgroundColor: colors.fog }}>
        {t("approvals.rmRfBuild")}
      </Text>

      <Text kind="caption">{t("approvals.sayApproveOrDeny")}</Text>

      <Button label={t("common.approve")} onPress={() => respond("approve")} />

      <Button
        label={t("common.alwaysForThisThread")}
        tone="soft"
        onPress={() => respond("alwaysForThisThread")}
      />

      <Button label={t("common.deny")} tone="danger" onPress={() => respond("deny")} />
    </Sheet>
  );
}
