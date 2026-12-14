import { I18nManager, StyleSheet } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";

import { colors } from "../../theme/tokens.ts";
import { dot, dotGeometry } from "./geometry.ts";

const direction = I18nManager.isRTL ? -1 : 1;

const styles = StyleSheet.create({
  dot: {
    position: "absolute",
    height: dot.size,
    borderRadius: dot.size / 2,
    backgroundColor: colors.sub,
  },
  accent: { backgroundColor: colors.active },
});

interface IDot {
  index: number;
  page: SharedValue<number>;
}

export function Dot(props: IDot) {
  const { page, index } = props;

  const fill = useAnimatedStyle(() => {
    const { width, shift } = dotGeometry(index, page.get());

    return { width, transform: [{ translateX: direction * shift }] };
  });

  const accent = useAnimatedStyle(() => ({ opacity: dotGeometry(index, page.get()).focus }));

  const position = { start: index * dot.stride };

  return (
    <>
      <Animated.View style={[styles.dot, position, fill]} />
      <Animated.View style={[styles.dot, styles.accent, position, fill, accent]} />
    </>
  );
}
