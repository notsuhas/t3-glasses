import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";

import { optionLabel, useTranslation } from "../../../i18n/setup.ts";
import { completedReply, loginResult } from "../../../state/demo/data.ts";
import { saveThread } from "../../../state/threads.ts";
import { Press } from "../../../ui/motion/Press.tsx";
import { motion } from "../../../ui/motion/tokens.ts";
import { Icon } from "../../../ui/primitives/Icon.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";
import { finish, type IThread } from "../model.ts";
import { easeOut, type TAnimatedStyle } from "../motion.ts";

interface IProgress {
  thread: IThread;
}

const SAMPLE_DONE = 0.4;

const styles = StyleSheet.create({
  track: { height: 5, borderRadius: 3, backgroundColor: colors.fog, overflow: "hidden" },
});

const fill = {
  ...StyleSheet.absoluteFill,
  backgroundColor: colors.blue,
  transformOrigin: "left",
  transitionProperty: "transform",
  transitionDuration: motion.ENTER * 2,
  transitionTimingFunction: easeOut,
  transform: [{ scaleX: SAMPLE_DONE }],
} satisfies TAnimatedStyle;

export function Progress(props: IProgress) {
  const { thread } = props;
  const { t } = useTranslation();

  const login = thread.id === "login";

  function complete() {
    const summary = login ? loginResult : completedReply(thread.project);

    saveThread({
      ...finish(thread, "done", summary),
      duration: login ? t("thread.totalTime") : thread.duration,
    });
  }

  return (
    <Press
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

      <View style={styles.track}>
        <Animated.View style={fill} />
      </View>

      <Text kind="code">
        {login ? t("thread.testOutput") : t("thread.running")}
        <Text color={colors.blue}> ▍</Text>
      </Text>

      {thread.pending && (
        <Text kind="caption">
          {t("thread.switchingToProviderWhenFinished", {
            provider: optionLabel(thread.pending.provider),
          })}
        </Text>
      )}
    </Press>
  );
}
