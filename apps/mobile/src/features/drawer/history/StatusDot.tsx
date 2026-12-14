import { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { useReduced } from "../../../ui/motion/use-reduced.ts";
import { colors } from "../../../ui/theme/tokens.ts";
import type { TDot } from "./dot.ts";

interface IStatusDot {
  tone: TDot;
}

const pulse = { duration: 600 };

const tones: Record<TDot, string> = {
  running: colors.blue,
  attention: colors.red,
  online: colors.ok,
  connecting: colors.sub,
  offline: colors.sub,
};

const styles = StyleSheet.create({
  dot: { width: 8, height: 8, borderRadius: 4 },
});

export function StatusDot(props: IStatusDot) {
  const { tone } = props;
  const reduced = useReduced();
  const opacity = useSharedValue(1);
  const pulsing = (tone === "running" || tone === "connecting") && !reduced;

  useEffect(() => {
    if (!pulsing) return;

    opacity.set(withRepeat(withTiming(0.3, pulse), -1, true));

    return () => {
      cancelAnimation(opacity);
      opacity.set(1);
    };
  }, [opacity, pulsing]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.get() }));

  return <Animated.View style={[styles.dot, { backgroundColor: tones[tone] }, style]} />;
}
