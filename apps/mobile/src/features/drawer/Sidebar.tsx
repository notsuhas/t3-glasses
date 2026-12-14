import { usePathname } from "expo-router";
import { memo, useRef, type ComponentRef } from "react";
import { AccessibilityInfo, ScrollView, StyleSheet, View } from "react-native";
import { useAnimatedReaction } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { useTranslation } from "../../i18n/setup.ts";
import { useThreads } from "../../state/threads.ts";
import { Text } from "../../ui/primitives/Text.tsx";
import { useSidebar } from "../shell/context.ts";
import { Footer } from "./Footer.tsx";
import { History } from "./history/History.tsx";
import { goTo, startChat } from "./navigate.ts";
import { NavRow } from "./NavRow.tsx";
import { Reveal } from "./Reveal.tsx";

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 20 },
  list: { paddingBottom: 24 },
  heading: { paddingTop: 6, paddingBottom: 14 },
});

function SidebarView() {
  const { t } = useTranslation();

  const { top, bottom } = useSafeAreaInsets();
  const current = usePathname();
  const threads = useThreads();
  const { progress } = useSidebar();
  const heading = useRef<ComponentRef<typeof View>>(null);
  const running = threads.filter((item) => item.status === "running").length;

  const focus = () => {
    if (heading.current) AccessibilityInfo.sendAccessibilityEvent(heading.current, "focus");
  };

  useAnimatedReaction(
    () => progress.get() >= 1,
    (open, before) => {
      if (open && before === false) scheduleOnRN(focus);
    },
  );

  return (
    <View style={[styles.root, { paddingTop: top, paddingBottom: Math.max(bottom, 12) }]}>
      <ScrollView
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        alwaysBounceVertical={false}
      >
        <Reveal order={0} style={styles.heading}>
          <View
            ref={heading}
            accessible
            accessibilityRole="header"
            accessibilityLabel={t("common.appName")}
          >
            <Text kind="heading">{t("common.appName")}</Text>
          </View>
        </Reveal>

        <Reveal order={1}>
          <NavRow
            icon="square.and.pencil"
            label={t("common.newChat")}
            onPress={() => startChat(current)}
          />
        </Reveal>

        <Reveal order={2}>
          <NavRow
            icon="magnifyingglass"
            label={t("common.search")}
            onPress={() => goTo("/search", current)}
          />
        </Reveal>

        <Reveal order={3}>
          <NavRow
            icon="checklist"
            label={t("drawer.tasks")}
            badge={running}
            hint={running ? t("drawer.runningCount", { count: running }) : undefined}
            onPress={() => goTo("/tasks", current)}
          />
        </Reveal>

        <Reveal order={4}>
          <NavRow
            icon="eyeglasses"
            label={t("common.glasses")}
            onPress={() => goTo("/glasses", current)}
          />
        </Reveal>

        <History threads={threads} current={current} order={5} />
      </ScrollView>

      <Reveal order={8}>
        <Footer current={current} />
      </Reveal>
    </View>
  );
}

export const Sidebar = memo(SidebarView);
