import { useCallback, useRef } from "react";
import type { LayoutChangeEvent } from "react-native";
import { useSharedValue, withTiming } from "react-native-reanimated";

import { motion } from "../../../ui/motion/tokens.ts";

export const growTiming = { duration: motion.SMALL, easing: motion.EASE_OUT };

// Tracks a child's measured size; the first measure lands instantly, later ones animate.
export function useMeasured(axis: "height" | "width", initial: number) {
  const size = useSharedValue(initial);
  const measured = useRef(false);

  const onLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const next = event.nativeEvent.layout[axis];

      size.set(measured.current ? withTiming(next, growTiming) : next);

      measured.current = true;
    },
    [axis, size],
  );

  return { size, onLayout };
}
