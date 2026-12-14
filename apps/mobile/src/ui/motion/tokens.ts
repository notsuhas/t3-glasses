import { Easing } from "react-native-reanimated";

function spring(duration: number, bounce: number) {
  return { duration, dampingRatio: 1 - bounce };
}

export const motion = {
  EASE_OUT: Easing.bezier(0.23, 1, 0.32, 1),
  EASE_IN_OUT: Easing.bezier(0.33, 0, 0.67, 1),
  EASE_SETTLE: Easing.bezier(0.245, 0.68, 0.5, 1),
  EASE_SHEET: Easing.bezier(0.32, 0.72, 0, 1),
  PRESS: 100,
  PRESS_SCALE: 0.97,
  PRESS_RELEASE: 160,
  SMALL: 180,
  ENTER: 240,
  EXIT: 160,
  SPRING_SETTLE: spring(400, 0),
  SPRING_SNAP: spring(400, 0.2),
  SPRING_PANEL: spring(300, 0.2),
  BREATH: 1600,
};
