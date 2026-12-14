import type { ViewProps } from "react-native";
import { useReanimatedKeyboardAnimation } from "react-native-keyboard-controller";
import {
  useAnimatedProps,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";

import { useReduced } from "../../ui/motion/use-reduced.ts";

export function useKeyboardFold(size: number, compact: number) {
  const { progress } = useReanimatedKeyboardAnimation();
  const reduced = useReduced();
  const scroll = useSharedValue(0);
  const space = useSharedValue(size);

  const onScroll = useAnimatedScrollHandler((event) => {
    scroll.set(event.contentOffset.y);
  });

  const orb = useAnimatedStyle(() => {
    const amount = reduced ? 0 : progress.get();

    return {
      transform: [
        { translateY: (scroll.get() - (space.get() - size) / 2 - 10) * amount },
        { scale: 1 - (1 - compact / size) * amount },
      ],
    };
  });

  const sections = useAnimatedStyle(() => {
    const amount = progress.get();

    return {
      opacity: Math.max(0, 1 - amount * 1.5),
      transform: [{ translateY: reduced ? 0 : -32 * amount }],
    };
  });

  const visibility = useAnimatedProps<ViewProps>(() => {
    const hidden = progress.get() > 0.5;

    return {
      pointerEvents: hidden ? "none" : "auto",
      accessibilityElementsHidden: hidden,
      importantForAccessibility: hidden ? "no-hide-descendants" : "auto",
    };
  });

  return { space, onScroll, orb, sections, visibility };
}
