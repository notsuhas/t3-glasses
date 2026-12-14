import type { ComponentProps } from "react";
import type Animated from "react-native-reanimated";
import { cubicBezier, LinearTransition } from "react-native-reanimated";

import { motion } from "../../ui/motion/tokens.ts";

export const easeOut = cubicBezier(0.23, 1, 0.32, 1);

export type TAnimatedStyle = ComponentProps<typeof Animated.View>["style"];

export const resize = LinearTransition.duration(motion.SMALL).easing(motion.EASE_OUT);
