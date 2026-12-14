import { useIsFocused } from "expo-router";
import { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { useReduced } from "../../ui/motion/use-reduced.ts";
import { colors } from "../../ui/theme/tokens.ts";

const halfPulse = 600;
const pulse = { duration: halfPulse, easing: Easing.inOut(Easing.sin) };

const styles = StyleSheet.create({
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.blue },
});

export function Activity() {
  const reduced = useReduced();
  const focused = useIsFocused();
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (reduced || !focused) {
      opacity.set(1);

      return;
    }

    opacity.set(withRepeat(withTiming(0.32, pulse), -1, true));

    return () => cancelAnimation(opacity);
  }, [opacity, reduced, focused]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.get() }));

  return <Animated.View style={[styles.dot, style]} />;
}
