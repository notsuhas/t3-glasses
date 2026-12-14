import { useLocalSearchParams, useNavigation } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import type { IT3Client } from "@repo/t3-client";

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
import { finish, type IThread } from "../thread/model.ts";

interface IStopRun {
  demo: boolean;
  api: IT3Client | undefined;
  thread: IThread;
  threadId: string;
  runId: string | undefined;
  summary: string;
}

async function stopRun(run: IStopRun): Promise<"done" | "unreachable" | "failed"> {
  const { demo, api, thread, threadId, runId, summary } = run;

  if (demo) {
    saveThread(finish(thread, "cancelled", summary));

    return "done";
  }

  if (!api || !runId) return "unreachable";

  return api.interruptRun({ threadId, runId }).then(
    () => "done",
    () => "failed",
  );
}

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

  const live = thread?.status === "running" && runId === thread.runId;

  if (!thread || !live)
    return (
      <Sheet title={t("tasks.cancelRun")}>
        <Text>{t("tasks.notRunning")}</Text>
      </Sheet>
    );

  function finished() {
    haptics.destructiveConfirm();

    if (navigation.isFocused()) back();
  }

  async function cancel() {
    if (saving || !thread || !live) return;

    save(true);
    fail(false);

    const summary = t("tasks.runCancelledChangesAlreadyMadeAreStill");
    const outcome = await stopRun({ demo, api, thread, threadId: id, runId, summary });

    if (outcome === "done") return finished();

    save(false);
    fail(true);

    if (outcome === "failed") haptics.runFailed();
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
