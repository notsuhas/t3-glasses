import { router } from "expo-router";
import { StyleSheet, View } from "react-native";

import { optionLabel, useTranslation } from "../../i18n/setup.ts";
import { Glass } from "../../ui/glass/Glass.tsx";
import { newChat } from "../../ui/navigation/actions.ts";
import { Header } from "../../ui/navigation/Header.tsx";
import { IconButton } from "../../ui/primitives/IconButton.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";
import type { IThread } from "./model.ts";

interface ITopBar {
  thread: IThread;
  top: number;
}

const styles = StyleSheet.create({
  top: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    paddingBottom: 14,
    backgroundImage: `linear-gradient(to bottom, ${colors.paper} 62%, ${colors.fade})`,
  },
  controls: { ...layout.row, gap: 0 },
});

export function TopBar(props: ITopBar) {
  const { thread, top } = props;
  const { t } = useTranslation();

  return (
    <View style={[styles.top, { paddingTop: top }]} pointerEvents="box-none">
      <Header
        menu
        title={thread.title}
        detail={`${optionLabel(thread.status)} · ${thread.duration}`}
        end={
          <Glass interactive style={styles.controls}>
            <IconButton
              plain
              name="square.and.pencil"
              label={t("common.newChat")}
              onPress={newChat}
            />

            <IconButton
              plain
              name="ellipsis"
              label={t("thread.actions")}
              onPress={() => router.push({ pathname: "/actions", params: { id: thread.id } })}
            />
          </Glass>
        }
      />
    </View>
  );
}
