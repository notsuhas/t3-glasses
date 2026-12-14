import { StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { motion } from "../../../ui/motion/tokens.ts";
import { useReduced } from "../../../ui/motion/use-reduced.ts";
import { colors, layout, radius } from "../../../ui/theme/tokens.ts";

interface IRings {
  size: number;
  color?: string;
}

const RIPPLE = 2400;

const ripple = {
  from: { opacity: 0.5, transform: [{ scale: 1 }] },
  to: { opacity: 0, transform: [{ scale: 1.7 }] },
};

const styles = StyleSheet.create({
  ring: { position: "absolute", borderRadius: radius.pill, borderWidth: 1.5 },
});

// Ripples out from the badge while something is in flight; static fill under reduced motion.
export function Rings(props: IRings) {
  const { size, color = colors.blue } = props;
  const reduced = useReduced();

  return (
    <Animated.View
      pointerEvents="none"
      entering={FadeIn.duration(motion.SMALL)}
      exiting={FadeOut.duration(motion.EXIT)}
      style={[StyleSheet.absoluteFill, layout.center]}
    >
      {[0, RIPPLE / 2].map((delay) =>
        reduced ? (
          <View
            key={delay}
            style={[styles.ring, { width: size * 1.25, height: size * 1.25, borderColor: color }]}
          />
        ) : (
          <Animated.View
            key={delay}
            style={[
              styles.ring,
              {
                width: size,
                height: size,
                borderColor: color,
                opacity: 0,
                animationName: ripple,
                animationDuration: RIPPLE,
                animationDelay: delay,
                animationTimingFunction: "ease-out",
                animationIterationCount: "infinite",
              },
            ]}
          />
        ),
      )}
    </Animated.View>
  );
}
