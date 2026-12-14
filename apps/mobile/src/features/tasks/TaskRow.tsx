import { router } from "expo-router";
import { memo } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { optionLabel, useTranslation } from "../../i18n/setup.ts";
import { Press } from "../../ui/motion/Press.tsx";
import { motion } from "../../ui/motion/tokens.ts";
import { openThread } from "../../ui/navigation/actions.ts";
import { Chip } from "../../ui/primitives/Chip.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout, radius, space } from "../../ui/theme/tokens.ts";
import type { IThread } from "../thread/model.ts";
import { Activity } from "./Activity.tsx";

interface ITaskRow {
  thread: IThread;
}

const enter = FadeIn.duration(motion.SMALL).easing(motion.EASE_OUT);
const exit = FadeOut.duration(motion.SMALL).easing(motion.EASE_OUT);

const styles = StyleSheet.create({
  row: { gap: space.sm, paddingVertical: space.md },
  details: { gap: 5, paddingVertical: space.xs },
  highlight: { inset: -space.sm, borderRadius: radius.control },
  status: { ...layout.row, minHeight: 36, gap: space.sm },
  time: { fontVariant: ["tabular-nums"], maxWidth: "40%" },
});

const inks = {
  running: colors.blue,
  done: colors.ok,
  failed: colors.red,
  cancelled: colors.sub,
  denied: colors.red,
  idle: colors.sub,
  needsApproval: colors.red,
};

export const TaskRow = memo(function TaskRow(props: ITaskRow) {
  const { thread } = props;
  const { t } = useTranslation();
  const { id, status, project, provider, title, summary, model, time, duration } = thread;
  const running = status === "running";
  const approval = status === "needsApproval";
  const color = inks[status];

  function open() {
    openThread(id);
  }

  return (
    <View style={[styles.row, layout.divider]}>
      <Press feedback="row" highlightStyle={styles.highlight} style={styles.details} onPress={open}>
        <View style={layout.row}>
          <Text bold style={layout.grow}>
            {title}
          </Text>
          <Text kind="caption" style={styles.time}>
            {running || approval ? duration : time}
          </Text>
        </View>
        <Text kind="caption">
          {[optionLabel(provider), model, project].filter(Boolean).join(" · ")}
        </Text>
        {!!summary && <Text numberOfLines={2}>{summary}</Text>}
      </Press>

      <Animated.View
        key={status}
        {...(running || approval ? { entering: enter, exiting: exit } : {})}
        style={styles.status}
      >
        {approval ? (
          <Chip icon="shield" tone="danger" label={optionLabel(status)} onPress={open} />
        ) : (
          <>
            {running ? (
              <Activity />
            ) : (
              <Icon name={status === "done" ? "checkmark" : "xmark"} size={16} color={color} />
            )}
            <Text kind="caption" style={layout.grow} color={color}>
              {optionLabel(status)}
            </Text>
            {running && (
              <Chip
                label={t("common.cancel")}
                onPress={() => router.push({ pathname: "/cancel", params: { id } })}
              />
            )}
          </>
        )}
      </Animated.View>
    </View>
  );
});
