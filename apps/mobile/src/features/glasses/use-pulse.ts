import { useEffect } from "react";
import { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";

import { useReduced } from "../../ui/motion/use-reduced.ts";

export function usePulse(waiting: boolean) {
  const reduced = useReduced();
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.set(waiting && !reduced ? withRepeat(withTiming(0.35, { duration: 650 }), -1, true) : 1);

    return () => pulse.set(1);
  }, [pulse, reduced, waiting]);

  return useAnimatedStyle(() => ({ opacity: pulse.get() }));
}
