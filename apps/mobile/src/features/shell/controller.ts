import { makeMutable, withSpring, withTiming } from "react-native-reanimated";

import { motion } from "../../ui/motion/tokens.ts";

export const progress = makeMutable(0);

export const reducedMotion = makeMutable(false);

// The side a release or call is heading to; -1 while dragging or once it has landed.
export const landing = makeMutable(-1);

let pending: (() => void) | undefined;

export function animateSidebar(target: 0 | 1, velocity = 0) {
  "worklet";

  landing.set(target);

  progress.set(
    reducedMotion.get()
      ? withTiming(target, {
          duration: target ? motion.ENTER : motion.EXIT,
          easing: motion.EASE_OUT,
        })
      : withSpring(target, { ...motion.SPRING_PANEL, velocity }),
  );
}

export function openSidebar() {
  pending = undefined;

  animateSidebar(1);
}

export function closeSidebar(then?: () => void) {
  if (progress.get() <= 0) {
    then?.();

    return;
  }

  pending = then;

  animateSidebar(0);
}

export function dropPending() {
  pending = undefined;
}

export function landed(target: number) {
  const next = pending;

  pending = undefined;

  if (target === 0) next?.();
}
