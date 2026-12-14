import { StyleSheet } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { useTranslation } from "../../i18n/setup.ts";
import { motion } from "../../ui/motion/tokens.ts";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";

interface IEmpty {
  query: string;
  pending: boolean;
  failed: boolean;
  hasThreads: boolean;
}

const enter = FadeIn.duration(motion.SMALL).easing(motion.EASE_OUT);
const loading = FadeIn.delay(motion.ENTER).duration(motion.SMALL).easing(motion.EASE_OUT);
const exit = FadeOut.duration(motion.EXIT).easing(motion.EASE_OUT);

const styles = StyleSheet.create({
  empty: { gap: 9, paddingTop: 48, paddingHorizontal: 32 },
});

export function Empty(props: IEmpty) {
  const { query, pending, failed, hasThreads } = props;
  const { t } = useTranslation();

  if (pending)
    return (
      <Animated.View key="pending" entering={loading} style={styles.empty}>
        <Text center color={colors.sub}>
          {t("search.searching")}
        </Text>
      </Animated.View>
    );

  const title = hasThreads || query ? t("search.noMatchingThreads") : t("search.empty");

  return (
    <Animated.View
      entering={enter}
      exiting={exit}
      accessibilityLiveRegion="polite"
      style={[layout.center, styles.empty]}
    >
      <Icon name={failed ? "wifi" : "magnifyingglass"} size={32} color={colors.sub} />

      <Text center kind="section">
        {failed ? t("search.failed") : title}
      </Text>

      <Text center color={colors.sub}>
        {failed ? t("search.retry") : t(hasThreads || query ? "search.tryAnother" : "search.start")}
      </Text>
    </Animated.View>
  );
}
