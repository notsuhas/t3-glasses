import { FadeIn, FadeOut, LinearTransition } from "react-native-reanimated";

import { motion } from "./tokens.ts";

export const fadeIn = FadeIn.duration(motion.SMALL).easing(motion.EASE_OUT);

export const fadeOut = FadeOut.duration(motion.SMALL).easing(motion.EASE_OUT);

export const reflow = LinearTransition.duration(motion.SMALL).easing(motion.EASE_OUT);
