import { useEffect } from "react";
import { useSharedValue } from "react-native-reanimated";

import { audio } from "@repo/native-audio";

import { deriveMicLevel } from "./motion.ts";

export function useCaptureLevel(enabled: boolean) {
  const level = useSharedValue(0);

  useEffect(() => {
    if (!enabled) return;

    const listener = audio.addListener("onCaptureLevel", (event) => {
      level.set(deriveMicLevel(event.rms));
    });

    return () => {
      listener.remove();
      level.set(0);
    };
  }, [enabled, level]);

  return level;
}
