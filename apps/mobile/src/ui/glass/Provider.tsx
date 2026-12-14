import { useEffect, useState, type ReactNode } from "react";
import { AccessibilityInfo } from "react-native";

import { GlassContext, supportsGlass } from "./context.ts";

const transparencyEvent = "reduceTransparencyChanged";

interface IGlassProvider {
  children: ReactNode;
}

export function GlassProvider(props: IGlassProvider) {
  const { children } = props;
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    if (!supportsGlass) return;

    let pending = true;

    const subscription = AccessibilityInfo.addEventListener(transparencyEvent, (value) => {
      pending = false;

      setReduced(value);
    });

    void AccessibilityInfo.isReduceTransparencyEnabled()
      .then((value) => {
        if (pending) setReduced(value);
      })
      .catch(() => {
        if (pending) setReduced(true);
      });

    return () => {
      pending = false;

      subscription.remove();
    };
  }, []);

  return <GlassContext value={!reduced}>{children}</GlassContext>;
}
