import { isLiquidGlassAvailable } from "expo-glass-effect";
import { useEffect, useState, type ReactNode } from "react";
import { AccessibilityInfo, Platform } from "react-native";

import { GlassContext } from "./context.ts";

const transparencyEvent = "reduceTransparencyChanged";

interface IGlassProvider {
  children: ReactNode;
}

export function GlassProvider(props: IGlassProvider) {
  const { children } = props;
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    if (Platform.OS !== "ios" || !isLiquidGlassAvailable()) return;

    let pending = true;

    const subscription = AccessibilityInfo.addEventListener(transparencyEvent, (value) => {
      pending = false;

      setReduced(value);
    });

    void AccessibilityInfo.isReduceTransparencyEnabled()
      .then((value) => {
        if (pending) setReduced(value);
      })
      .catch(() => setReduced(true));

    return () => {
      pending = false;

      subscription.remove();
    };
  }, []);

  return <GlassContext value={!reduced}>{children}</GlassContext>;
}
