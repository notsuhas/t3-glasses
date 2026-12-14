import { useTapGesture } from "react-native-gesture-handler";
import { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { motion } from "./tokens.ts";
import { useReduced } from "./use-reduced.ts";

const pressIn = { duration: motion.PRESS, easing: motion.EASE_OUT };
const release = { duration: motion.PRESS_RELEASE, easing: motion.EASE_SETTLE };

export function usePress(row: boolean, disabled = false) {
  const reduced = useReduced();
  const progress = useSharedValue(0);

  // Observe the touch without taking activation or accessibility away from Pressable.
  const gesture = useTapGesture({
    enabled: !disabled,
    cancelsTouchesInView: false,
    cancelsJSResponder: false,
    maxDistance: 12,
    onBegin: () => {
      "worklet";

      progress.set(withTiming(1, pressIn));
    },
    onFinalize: () => {
      "worklet";

      progress.set(withTiming(0, release));
    },
  });

  const feedback = useAnimatedStyle(() => {
    const amount = disabled ? 0 : progress.get();

    if (row) return { opacity: amount };

    if (reduced) return { opacity: 1 - 0.28 * amount, transform: [{ scale: 1 }] };

    return { opacity: 1, transform: [{ scale: 1 - (1 - motion.PRESS_SCALE) * amount }] };
  });

  return { gesture, feedback };
}
