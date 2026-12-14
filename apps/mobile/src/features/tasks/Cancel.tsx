import { useLocalSearchParams, useNavigation } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { optionLabel, useTranslation } from "../../i18n/setup.ts";
import { useSettings } from "../../state/preferences.ts";
import { useT3 } from "../../state/t3/context.ts";
import { saveThread, useThread } from "../../state/threads.ts";
import { haptics } from "../../ui/motion/haptics.ts";
import { back } from "../../ui/navigation/actions.ts";
import { Sheet } from "../../ui/navigation/Sheet.tsx";
import { Button } from "../../ui/primitives/Button.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";
import { finish } from "../thread/model.ts";

export function Cancel() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const thread = useThread(id);
  const { api } = useT3();
  const demo = useSettings((state) => state.demo);
  const navigation = useNavigation();
  const [runId] = useState(thread?.runId);
  const [saving, save] = useState(false);
  const [failed, fail] = useState(false);

  if (!thread || thread.status !== "running" || runId !== thread.runId)
    return (
      <Sheet title={t("tasks.cancelRun")}>
        <Text>{t("tasks.notRunning")}</Text>
      </Sheet>
    );

  async function cancel() {
    if (saving || thread?.status !== "running" || runId !== thread.runId) return;

    save(true);
    fail(false);

    if (demo) {
      saveThread(finish(thread, "cancelled", t("tasks.runCancelledChangesAlreadyMadeAreStill")));
    } else if (api && runId) {
      try {
        await api.interruptRun({ threadId: id, runId });
      } catch {
        save(false);
        fail(true);
        haptics.runFailed();

        return;
      }
    } else {
      save(false);
      fail(true);

      return;
    }

    haptics.destructiveConfirm();

    if (navigation.isFocused()) back();
  }

  return (
    <Sheet>
      <Text kind="heading" accessibilityRole="header" center>
        {t("tasks.cancelTitle", { title: thread.title })}
      </Text>

      <Text center>
        {t("tasks.providerWillStopWorkingInProjectChanges", {
          provider: optionLabel(thread.provider),
          project: thread.project,
        })}
      </Text>

      {failed && (
        <Text accessibilityRole="alert" center color={colors.red}>
          {t("tasks.couldNotCancel")}
        </Text>
      )}

      <View style={layout.stack}>
        <Button
          disabled={saving}
          label={t(saving ? "tasks.cancelling" : "tasks.cancelRun")}
          tone="danger"
          onPress={() => void cancel()}
        />
        <Button disabled={saving} label={t("tasks.keepRunning")} tone="soft" onPress={back} />
      </View>
    </Sheet>
  );
}
