import { useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

const motionEvent = "reduceMotionChanged";

export function useReduced() {
  const [reduced, setReduced] = useState(useReducedMotion());

  useEffect(() => {
    const listener = AccessibilityInfo.addEventListener(motionEvent, setReduced);

    return () => listener.remove();
  }, []);

  return reduced;
}
