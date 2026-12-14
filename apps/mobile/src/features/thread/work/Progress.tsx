import { notificationAsync, NotificationFeedbackType } from "expo-haptics";
import { Pressable, View } from "react-native";

import { useTranslation, optionLabel } from "../../../i18n/setup.ts";
import { loginResult, completedReply } from "../../../state/preview/data.ts";
import { saveThread } from "../../../state/threads.ts";
import { Icon } from "../../../ui/primitives/Icon.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";
import { finish, type IThread } from "../model.ts";

interface IProgress {
  thread: IThread;
}

export function Progress(props: IProgress) {
  const { thread } = props;
  const { t } = useTranslation();

  const login = thread.id === "login";

  function complete() {
    const summary = login ? loginResult : completedReply(thread.project);

    void notificationAsync(NotificationFeedbackType.Success);

    saveThread({
      ...finish(thread, "done", summary),
      duration: login ? t("thread.totalTime") : thread.duration,
    });
  }

  return (
    <Pressable
      accessibilityLabel={t("thread.finishPreviewRun")}
      onPress={complete}
      style={layout.panel}
    >
      <View style={layout.row}>
        <Icon name="sparkles" color={colors.violet} />

        <Text bold style={layout.grow}>
          {login
            ? t("thread.runningTheLoginTest")
            : t("thread.workingInProject", { project: thread.project })}
        </Text>

        {login && <Text kind="caption">{t("thread.sampleProgress")}</Text>}
      </View>

      <View style={{ height: 5, backgroundColor: colors.fog, borderRadius: 4 }}>
        <View style={{ width: "40%", height: 5, backgroundColor: colors.blue }} />
      </View>

      <Text kind="code">
        {login ? t("thread.testOutput") : t("thread.running")}
        <Text color={colors.blue}>│</Text>
      </Text>

      {thread.pending && (
        <Text kind="caption">
          {t("thread.switchingToProviderWhenFinished", {
            provider: optionLabel(thread.pending.provider),
          })}
        </Text>
      )}
    </Pressable>
  );
}
