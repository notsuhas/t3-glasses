import { I18nManager, StyleSheet } from "react-native";
import Animated, { clamp, useAnimatedStyle, type SharedValue } from "react-native-reanimated";

import { colors } from "../../theme/tokens.ts";

export const dot = { size: 8, active: 20, stride: 14 };

const extra = dot.active - dot.size;
const direction = I18nManager.isRTL ? -1 : 1;

const styles = StyleSheet.create({
  dot: {
    position: "absolute",
    height: dot.size,
    borderRadius: dot.size / 2,
    backgroundColor: colors.ink,
  },
});

interface IDot {
  index: number;
  page: SharedValue<number>;
}

export function Dot(props: IDot) {
  const { page, index } = props;

  const fill = useAnimatedStyle(() => {
    const offset = index - page.get();
    const focus = 1 - Math.min(1, Math.abs(offset));

    return {
      width: dot.size + extra * focus,
      opacity: 0.32 + 0.68 * focus,
      transform: [{ translateX: direction * extra * clamp(offset, 0, 1) }],
    };
  });

  return <Animated.View style={[styles.dot, { start: index * dot.stride }, fill]} />;
}
