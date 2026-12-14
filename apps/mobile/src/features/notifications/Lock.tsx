import { router } from "expo-router";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTranslation } from "../../i18n/setup.ts";
import { useSettings } from "../../state/preferences.ts";
import { back, openThread } from "../../ui/navigation/actions.ts";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { IconButton } from "../../ui/primitives/IconButton.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";
import { Notice } from "./Notice.tsx";
import { Wallpaper } from "./Wallpaper.tsx";

function result() {
  openThread("login");
}

function approve() {
  openThread("build");
}

function restart() {
  router.push("/voice");
}

const demoActions = { result, approve, restart };

export function Lock() {
  const { t } = useTranslation();
  const { top, bottom } = useSafeAreaInsets();
  const demo = useSettings((state) => state.demo);
  const actions: Partial<typeof demoActions> = demo ? demoActions : {};

  return (
    <View style={[layout.page, { paddingTop: top, paddingBottom: Math.max(bottom, 12) }]}>
      <Wallpaper />

      <View style={[layout.row, layout.pad, { justifyContent: "space-between", minHeight: 54 }]}>
        <Text kind="caption" color={colors.ink}>
          {t("notifications.lockPreview")}
        </Text>

        <IconButton name="xmark" label={t("notifications.closeExample")} onPress={back} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, gap: 24, paddingHorizontal: 14, paddingVertical: 16 }}
      >
        <View style={{ gap: 5, alignItems: "center" }}>
          <Icon name="lock.fill" size={18} color={colors.ink} />

          <Text kind="section" center>
            {t("notifications.mondayDecember14")}
          </Text>

          <Text
            center
            numberOfLines={1}
            adjustsFontSizeToFit
            style={{
              fontSize: 96,
              lineHeight: 106,
              letterSpacing: -5,
              fontWeight: "600",
              width: "100%",
            }}
          >
            {t("notifications.sampleTime")}
          </Text>
        </View>

        <View style={{ flexGrow: 1, minHeight: 30 }} />

        <View style={{ gap: 7 }}>
          <Notice
            time={t("notifications.now")}
            title={t("notifications.runFinishedTitle")}
            message={t("notifications.claudeCodeFinishedTheLoginFixTwo")}
            action={actions.result}
          />

          <Notice
            time={t("notifications.oneMinuteAgo")}
            title={t("notifications.approvalTitle")}
            message={t("notifications.deletePrompt")}
            action={actions.approve}
          />

          <Notice
            time={t("notifications.twelveMinutesAgo")}
            title={t("notifications.listeningStoppedTitle")}
            message={t(
              demo ? "notifications.restartAssistant" : "notifications.assistantStoppedPreview",
            )}
            action={actions.restart}
          />
        </View>
      </ScrollView>
    </View>
  );
}
