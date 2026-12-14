import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { useTranslation } from "../../../i18n/setup.ts";
import { motion } from "../../../ui/motion/tokens.ts";
import { Icon } from "../../../ui/primitives/Icon.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors } from "../../../ui/theme/tokens.ts";

interface IPlaceholder {
  kind: "loading" | "empty";
}

const breath = { duration: motion.BREATH / 2, easing: motion.EASE_IN_OUT };

const styles = StyleSheet.create({
  skeleton: { gap: 14 },
  bubble: { alignSelf: "flex-end", width: "58%", height: 46, borderRadius: 22 },
  line: { height: 14, borderRadius: 7 },
  fill: { backgroundColor: colors.fog },
  empty: { alignItems: "center", gap: 10, paddingVertical: 40 },
});

const widths = ["92%", "84%", "61%"] as const;

function Skeleton() {
  const { t } = useTranslation();
  const level = useSharedValue(1);

  useEffect(() => {
    level.set(withRepeat(withTiming(0.45, breath), -1, true));

    return () => cancelAnimation(level);
  }, [level]);

  const pulse = useAnimatedStyle(() => ({ opacity: level.get() }));

  return (
    <Animated.View
      style={[styles.skeleton, pulse]}
      accessibilityRole="progressbar"
      accessibilityLabel={t("thread.loading")}
    >
      <View style={[styles.bubble, styles.fill]} />

      {widths.map((width) => (
        <View key={width} style={[styles.line, styles.fill, { width }]} />
      ))}
    </Animated.View>
  );
}

export function Placeholder(props: IPlaceholder) {
  const { kind } = props;
  const { t } = useTranslation();

  if (kind === "loading") return <Skeleton />;

  return (
    <View style={styles.empty}>
      <Icon name="bubble.left.and.bubble.right" size={28} color={colors.sub} />

      <Text kind="caption" center>
        {t("thread.noMessages")}
      </Text>
    </View>
  );
}
