import type { ReactNode } from "react";
import Animated, { cubicBezier } from "react-native-reanimated";

import { useReduced } from "../../../ui/motion/use-reduced.ts";

interface IFloat {
  children: ReactNode;
}

const drift = {
  from: { transform: [{ translateY: 0 }, { scale: 1 }] },
  "50%": { transform: [{ translateY: -6 }, { scale: 1.015 }] },
  to: { transform: [{ translateY: 0 }, { scale: 1 }] },
};

const idle = cubicBezier(0.33, 0, 0.67, 1);

// A slow idle drift so hero art reads as alive without drawing the eye.
export function Float(props: IFloat) {
  const { children } = props;
  const reduced = useReduced();

  return (
    <Animated.View
      style={{
        animationName: reduced ? "none" : drift,
        animationDuration: 6000,
        animationTimingFunction: idle,
        animationIterationCount: "infinite",
      }}
    >
      {children}
    </Animated.View>
  );
}
