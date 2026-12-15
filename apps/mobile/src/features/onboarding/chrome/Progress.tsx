import { useEffect } from "react";
import { StyleSheet, type LayoutChangeEvent } from "react-native";
import Animated, {
  css,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { motion } from "../../../ui/motion/tokens.ts";
import { colors, radius } from "../../../ui/theme/tokens.ts";

interface IProgress {
  value: number;
  visible: boolean;
  label: string;
}

const styles = css.create({
  track: {
    width: "100%",
    maxWidth: 168,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.fog,
    overflow: "hidden",
    transitionProperty: "opacity",
    transitionDuration: motion.SMALL,
  },
  fill: { ...StyleSheet.absoluteFill, borderRadius: radius.pill, backgroundColor: colors.ink },
});

const travel = { duration: 420, easing: motion.EASE_IN_OUT };

export function Progress(props: IProgress) {
  const { value, visible, label } = props;
  const width = useSharedValue(0);
  const progress = useSharedValue(value);

  useEffect(() => {
    progress.set(withTiming(value, travel));
  }, [progress, value]);

  // Slide a full-width fill instead of animating width, so the rounded end stays round.
  const fill = useAnimatedStyle(() => ({
    opacity: width.get() > 0 ? 1 : 0,
    transform: [{ translateX: (progress.get() - 1) * width.get() }],
  }));

  function measure(event: LayoutChangeEvent) {
    width.set(event.nativeEvent.layout.width);
  }

  return (
    <Animated.View
      accessible={visible}
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
      onLayout={measure}
      style={[styles.track, { opacity: visible ? 1 : 0 }]}
    >
      <Animated.View style={[styles.fill, fill]} />
    </Animated.View>
  );
}
