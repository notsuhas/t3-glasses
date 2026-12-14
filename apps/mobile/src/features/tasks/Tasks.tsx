import { LegendList } from "@legendapp/list/react-native";
import { router } from "expo-router";
import { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeOut, LinearTransition } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTranslation } from "../../i18n/setup.ts";
import { useThreads } from "../../state/threads.ts";
import { motion } from "../../ui/motion/tokens.ts";
import { useReduced } from "../../ui/motion/use-reduced.ts";
import { Header, headerHeight } from "../../ui/navigation/Header.tsx";
import { IconButton } from "../../ui/primitives/IconButton.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout, space } from "../../ui/theme/tokens.ts";
import type { IThread } from "../thread/model.ts";
import { deriveTaskGroups } from "./groups.ts";
import { TaskRow } from "./TaskRow.tsx";

const enter = FadeIn.duration(motion.SMALL).easing(motion.EASE_OUT);
const exit = FadeOut.duration(motion.SMALL).easing(motion.EASE_OUT);
const move = LinearTransition.duration(motion.SMALL).easing(motion.EASE_OUT);

const styles = StyleSheet.create({
  chrome: { position: "absolute", top: 0, left: 0, right: 0 },
  edge: {
    ...StyleSheet.absoluteFill,
    bottom: -space.lg,
    backgroundImage: `linear-gradient(to bottom, ${colors.paper}, ${colors.chrome} 63%, ${colors.fade})`,
  },
  heading: { paddingTop: space.xl, paddingBottom: space.xs },
  empty: { ...layout.stack, paddingVertical: 64 },
});

function key(thread: IThread) {
  return thread.id;
}

export function Tasks() {
  const { t } = useTranslation();
  const threads = useThreads();
  const { top, bottom, left, right } = useSafeAreaInsets();
  const reduced = useReduced();
  const { active, history, todayCount } = useMemo(() => deriveTaskGroups(threads), [threads]);

  return (
    <View style={[layout.page, { paddingTop: top, paddingLeft: left, paddingRight: right }]}>
      <View style={layout.grow}>
        <LegendList
          recycleItems={false}
          data={history}
          extraData={todayCount}
          keyExtractor={key}
          contentContainerStyle={{
            ...layout.pad,
            paddingTop: headerHeight,
            paddingBottom: bottom + space.xl,
          }}
          ListHeaderComponent={
            <View collapsable={false}>
              {active.length > 0 && (
                <Animated.View entering={enter} exiting={exit}>
                  <Text kind="section" accessibilityRole="header" style={styles.heading}>
                    {t("tasks.runningNow")}
                  </Text>
                </Animated.View>
              )}
              {active.map((thread) => (
                <Animated.View
                  key={thread.id}
                  entering={enter}
                  exiting={exit}
                  {...(reduced ? {} : { layout: move })}
                >
                  <TaskRow thread={thread} />
                </Animated.View>
              ))}
              {!history.length && !active.length && (
                <Animated.View entering={enter} style={styles.empty}>
                  <Text center kind="section">
                    {t("tasks.empty")}
                  </Text>
                  <Text center kind="caption">
                    {t("tasks.emptyDetail")}
                  </Text>
                </Animated.View>
              )}
            </View>
          }
          renderItem={({ item, index }) => (
            <View>
              {(index === 0 || index === todayCount) && (
                <Text kind="section" accessibilityRole="header" style={styles.heading}>
                  {t(index < todayCount ? "tasks.finishedToday" : "tasks.earlier")}
                </Text>
              )}
              <TaskRow thread={item} />
            </View>
          )}
        />
        <View style={styles.chrome}>
          <View style={styles.edge} pointerEvents="none" />
          <Header
            menu
            title={t("tasks.tasks")}
            end={
              <IconButton
                name="magnifyingglass"
                label={t("common.search")}
                onPress={() => router.push("/search")}
              />
            }
          />
        </View>
      </View>
    </View>
  );
}
