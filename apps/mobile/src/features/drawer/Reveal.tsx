import type { ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Animated, { Extrapolation, interpolate, useAnimatedStyle } from "react-native-reanimated";

import { useSidebar } from "../shell/context.ts";
import { reducedMotion } from "../shell/controller.ts";

interface IReveal {
  order: number;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

const first = 0.2;
const step = 0.05;
const span = 0.4;
const last = 8;
const offset = -14;

export function Reveal(props: IReveal) {
  const { order, children, style } = props;
  const { progress } = useSidebar();
  const start = first + Math.min(order, last) * step;

  const reveal = useAnimatedStyle(() => {
    const amount = interpolate(progress.get(), [start, start + span], [0, 1], Extrapolation.CLAMP);

    return {
      opacity: amount,
      transform: [{ translateX: reducedMotion.get() ? 0 : (1 - amount) * offset }],
    };
  });

  return <Animated.View style={[style, reveal]}>{children}</Animated.View>;
}
