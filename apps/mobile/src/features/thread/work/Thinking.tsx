import { useEffect } from "react";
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
import { colors, layout } from "../../../ui/theme/tokens.ts";

const breath = { duration: motion.BREATH / 2, easing: motion.EASE_IN_OUT };

// Waiting for the first token: a slow opacity breathe, never a spinner.
export function Thinking() {
  const { t } = useTranslation();
  const level = useSharedValue(1);

  useEffect(() => {
    level.set(withRepeat(withTiming(0.4, breath), -1, true));

    return () => cancelAnimation(level);
  }, [level]);

  const style = useAnimatedStyle(() => ({ opacity: level.get() }));

  return (
    <Animated.View
      style={[layout.row, { gap: 8 }, style]}
      accessibilityRole="progressbar"
      accessibilityLabel={t("thread.thinking")}
    >
      <Icon name="sparkles" size={18} color={colors.violet} />

      <Text kind="caption">{t("thread.thinking")}</Text>
    </Animated.View>
  );
}
