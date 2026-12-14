import { useCallback } from "react";
import type { LayoutChangeEvent } from "react-native";
import {
  clamp,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
} from "react-native-reanimated";

import { useReduced } from "../motion/use-reduced.ts";
import { headerHeight } from "./Header.tsx";

export function useCollapsingTitle() {
  const reduced = useReduced();
  const scroll = useSharedValue(0);
  const distance = useSharedValue(headerHeight);

  const measure = useCallback(
    (event: LayoutChangeEvent) => {
      const { y, height } = event.nativeEvent.layout;

      distance.set(Math.max(1, y + height));
    },
    [distance],
  );

  const onScroll = useAnimatedScrollHandler((event) => {
    scroll.set(event.contentOffset.y);
  });

  const progress = useDerivedValue(() => clamp(scroll.get() / distance.get(), 0, 1));

  const large = useAnimatedStyle(() => ({
    opacity: 1 - clamp(progress.get() * 1.5, 0, 1),
    transform: [{ scale: reduced ? 1 : 1 - 0.08 * progress.get() }],
  }));

  const compact = useAnimatedStyle(() => ({
    opacity: clamp((progress.get() - 0.45) / 0.55, 0, 1),
    transform: [{ translateY: reduced ? 0 : 6 * (1 - progress.get()) }],
  }));

  return { measure, onScroll, large, compact };
}
