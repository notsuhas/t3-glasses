import { router } from "expo-router";
import { memo } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeOut, LinearTransition } from "react-native-reanimated";
import { shallow } from "zustand/shallow";

import { useTranslation } from "../../i18n/setup.ts";
import { Press } from "../../ui/motion/Press.tsx";
import { motion } from "../../ui/motion/tokens.ts";
import { useReduced } from "../../ui/motion/use-reduced.ts";
import { openThread } from "../../ui/navigation/actions.ts";
import { Button } from "../../ui/primitives/Button.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Section } from "../../ui/primitives/Section.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";
import type { IThread } from "../thread/model.ts";

const enter = FadeIn.duration(motion.SMALL).easing(motion.EASE_OUT);
const exit = FadeOut.duration(motion.SMALL).easing(motion.EASE_OUT);
const move = LinearTransition.duration(motion.SMALL).easing(motion.EASE_OUT);

const styles = StyleSheet.create({
  stack: { gap: 20 },
  task: { gap: 6, padding: 15, borderRadius: 20 },
  title: { gap: 7 },
  suggestion: { minHeight: 52, gap: 14, borderRadius: 14, paddingVertical: 6 },
  recent: { fontWeight: "400" },
  empty: { paddingHorizontal: 22 },
});

function showTasks() {
  router.push("/tasks");
}

interface ICards {
  running: IThread[];
  recent: IThread[];
}

export const Cards = memo(
  function Cards(props: ICards) {
    const { t } = useTranslation();
    const { running, recent } = props;
    const transition = useReduced() ? {} : { layout: move };

    if (!running.length && !recent.length)
      return (
        <Animated.View entering={enter} exiting={exit} style={styles.empty}>
          <Text center kind="reply" color={colors.sub}>
            {t("home.start")}
          </Text>
        </Animated.View>
      );

    return (
      <View style={styles.stack}>
        {running.length > 0 && (
          <Animated.View entering={enter} exiting={exit} {...transition}>
            <Section
              title={t("home.runningNow")}
              flat
              action={<Button tone="link" label={t("common.seeAll")} onPress={showTasks} />}
            >
              <View style={layout.row}>
                {running.map((task) => (
                  <Animated.View
                    key={task.id}
                    style={layout.grow}
                    entering={enter}
                    exiting={exit}
                    {...transition}
                  >
                    <Press onPress={() => openThread(task.id)} style={[layout.panel, styles.task]}>
                      <View style={[layout.row, styles.title]}>
                        <Icon name="sparkles" color={colors.violet} size={19} />

                        <Text bold numberOfLines={1} style={layout.grow}>
                          {task.short ?? task.title}
                        </Text>
                      </View>

                      <Text kind="caption" numberOfLines={1}>
                        {task.project} · {task.duration}
                      </Text>
                    </Press>
                  </Animated.View>
                ))}
              </View>
            </Section>
          </Animated.View>
        )}

        {recent.length > 0 && (
          <Animated.View entering={enter} exiting={exit} {...transition}>
            <Section title={t("home.pickUpWhereYouLeftOff")} flat>
              {recent.map((item) => (
                <Animated.View key={item.id} entering={enter} exiting={exit} {...transition}>
                  <Press
                    accessibilityLabel={t("home.continueTitle", {
                      title: item.title,
                      project: item.project,
                    })}
                    onPress={() => openThread(item.id)}
                    style={[layout.row, layout.field, styles.suggestion]}
                  >
                    <Icon name="bubble.left" size={20} />

                    <View style={layout.grow}>
                      <Text numberOfLines={1} style={styles.recent}>
                        {item.title}
                      </Text>

                      <Text kind="caption" numberOfLines={1}>
                        {item.project} · {item.time}
                      </Text>
                    </View>

                    <Icon name="chevron.right" color={colors.sub} size={14} />
                  </Press>
                </Animated.View>
              ))}
            </Section>
          </Animated.View>
        )}
      </View>
    );
  },
  (previous, next) =>
    shallow(previous.running, next.running) && shallow(previous.recent, next.recent),
);
