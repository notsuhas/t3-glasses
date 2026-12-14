import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTranslation } from "../../../i18n/setup.ts";
import { Header } from "../../../ui/navigation/Header.tsx";
import { Icon } from "../../../ui/primitives/Icon.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";
import { Placeholder } from "./Placeholder.tsx";

interface IUnavailable {
  waiting: boolean;
}

const styles = StyleSheet.create({
  body: { ...layout.grow, ...layout.center, gap: 12, paddingHorizontal: 40 },
  waiting: { ...layout.grow, ...layout.pad, justifyContent: "flex-end", paddingBottom: 140 },
});

// Missing thread: still syncing from T3 (skeleton) or gone (explained).
export function Unavailable(props: IUnavailable) {
  const { waiting } = props;
  const { t } = useTranslation();
  const { top } = useSafeAreaInsets();

  return (
    <View style={[layout.page, { paddingTop: top }]}>
      <Header title={t("thread.thread")} />

      {waiting ? (
        <View style={styles.waiting}>
          <Placeholder kind="loading" />
        </View>
      ) : (
        <View style={styles.body}>
          <Icon name="bubble.left.and.exclamationmark.bubble.right" size={34} color={colors.sub} />

          <Text kind="section" center>
            {t("thread.threadUnavailable")}
          </Text>

          <Text kind="caption" center>
            {t("thread.threadUnavailableDetail")}
          </Text>
        </View>
      )}
    </View>
  );
}
