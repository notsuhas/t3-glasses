import { useWindowDimensions } from "react-native";
import { usePanGesture } from "react-native-gesture-handler";
import { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { haptics } from "../../../ui/motion/haptics.ts";
import { motion } from "../../../ui/motion/tokens.ts";
import { deriveSwipeCommit } from "./model.ts";

const RESISTANCE = 0.85;

export function useSwipeBack(onCommit: () => void, enabled: boolean) {
  const { width } = useWindowDimensions();
  const drag = useSharedValue(0);

  const gesture = usePanGesture({
    enabled,
    activeOffsetX: 18,
    failOffsetX: -18,
    failOffsetY: [-14, 14],
    onUpdate: (event) => {
      "worklet";

      drag.set(Math.max(0, event.translationX) * RESISTANCE);
    },
    onDeactivate: (event) => {
      "worklet";

      if (!event.canceled && deriveSwipeCommit(event.translationX, event.velocityX, width)) {
        haptics.drawerCommit();
        scheduleOnRN(onCommit);

        return;
      }

      drag.set(withSpring(0, { ...motion.SPRING_SNAP, velocity: event.velocityX }));
    },
  });

  const style = useAnimatedStyle(() => ({ transform: [{ translateX: drag.get() }] }));

  return { gesture, style, drag };
}
