import {
  withTiming,
  type EntryExitAnimationFunction,
  type SharedValue,
} from "react-native-reanimated";

import { motion } from "../../../ui/motion/tokens.ts";

const DISTANCE = 28;

const entering = { duration: motion.ENTER, easing: motion.EASE_OUT };
const leaving = { duration: motion.EXIT, easing: motion.EASE_OUT };

// Shared-axis X: direction is read on the UI thread so a reversed tap mid-flight still lands right.
export function enterStep(axis: SharedValue<number>, reduced: boolean): EntryExitAnimationFunction {
  return () => {
    "worklet";

    const from = reduced ? 0 : axis.get() * DISTANCE;

    return {
      initialValues: { opacity: 0, transform: [{ translateX: from }] },
      animations: {
        opacity: withTiming(1, entering),
        transform: [{ translateX: withTiming(0, entering) }],
      },
    };
  };
}

export function exitStep(
  axis: SharedValue<number>,
  drag: SharedValue<number>,
  reduced: boolean,
): EntryExitAnimationFunction {
  return () => {
    "worklet";

    const from = drag.get();
    const to = reduced ? from : from - axis.get() * DISTANCE;

    // Hand the swipe offset from the wrapper to the leaving page so nothing jumps.
    drag.set(0);

    return {
      initialValues: { opacity: 1, transform: [{ translateX: from }] },
      animations: {
        opacity: withTiming(0, leaving),
        transform: [{ translateX: withTiming(to, leaving) }],
      },
    };
  };
}
