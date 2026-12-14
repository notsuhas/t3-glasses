import { useEffect } from "react";
import { Easing, useSharedValue, withTiming } from "react-native-reanimated";

import { audio } from "@repo/native-audio";

const sampleSmoothing = 80;
const gain = 4;

export function useLevel(active: boolean) {
  const level = useSharedValue(0);

  useEffect(() => {
    if (!active) return;

    const subscription = audio.addListener("onCaptureLevel", ({ rms }) => {
      level.set(
        withTiming(Math.min(1, Math.max(0, rms * gain)), {
          duration: sampleSmoothing,
          easing: Easing.linear,
        }),
      );
    });

    return () => {
      subscription.remove();
      level.set(withTiming(0, { duration: sampleSmoothing, easing: Easing.linear }));
    };
  }, [active, level]);

  return level;
}
