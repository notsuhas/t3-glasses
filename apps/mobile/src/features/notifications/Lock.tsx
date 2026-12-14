import { router } from "expo-router";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTranslation } from "../../i18n/setup.ts";
import { loginResult } from "../../state/preview/data.ts";
import { saveThread, useThread } from "../../state/threads.ts";
import { Orb } from "../../ui/art/Orb.tsx";
import { Glass } from "../../ui/glass/Glass.tsx";
import { back, openThread } from "../../ui/navigation/actions.ts";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { IconButton } from "../../ui/primitives/IconButton.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { layout } from "../../ui/theme/tokens.ts";
import { finish } from "../thread/model.ts";
import { announcement } from "./message.ts";

export function Lock() {
  const { t } = useTranslation();

  const { top, bottom } = useSafeAreaInsets();
  const login = useThread("login");

  function result() {
    if (login)
      saveThread({ ...finish(login, "done", loginResult), duration: t("thread.totalTime") });

    openThread("login");
  }

  const alerts: [string, string, () => void][] = [
    [t("notifications.now"), t("notifications.claudeCodeFinishedTheLoginFixTwo"), result],
    [
      t("notifications.oneMinuteAgo"),
      announcement({ id: "needs-approval", prompt: t("notifications.deletePrompt") }, t),
      () => openThread("build"),
    ],
    [
      t("notifications.twelveMinutesAgo"),
      t("notifications.restartAssistant"),
      () => router.push("/voice"),
    ],
  ];

  return (
    <View
      style={{
        flex: 1,
        paddingTop: top,
        paddingBottom: bottom + 16,
        paddingHorizontal: 12,
        gap: 7,
        backgroundImage:
          "linear-gradient(165deg,rgba(55,98,155,1),rgba(143,192,218,1) 49%,rgba(44,50,103,1))",
      }}
    >
      <View style={layout.center}>
        <Icon name="lock.fill" />
      </View>

      <Text kind="section" center>
        {t("notifications.mondayDecember14")}
      </Text>

      <Text center style={{ fontSize: 96, lineHeight: 106, letterSpacing: -5, fontWeight: "600" }}>
        {t("notifications.sampleTime")}
      </Text>

      <View style={layout.grow} />

      {alerts.map(([time, message, action]) => (
        <Glass key={time} interactive>
          <Pressable style={[layout.row, { padding: 14 }]} onPress={action}>
            <Orb size={36} />

            <View style={layout.grow}>
              <View style={layout.row}>
                <Text bold style={layout.grow}>
                  {t("common.appName")}
                </Text>

                <Text kind="caption">{time}</Text>
              </View>

              <Text>{message}</Text>
            </View>
          </Pressable>
        </Glass>
      ))}

      <View style={layout.grow} />

      <View style={[layout.row, { justifyContent: "space-between", paddingHorizontal: 22 }]}>
        <IconButton name="xmark" label={t("notifications.closeExample")} onPress={back} />

        <IconButton
          name="camera"
          label={t("notifications.recentLooks")}
          onPress={() => openThread("look")}
        />
      </View>
    </View>
  );
}
