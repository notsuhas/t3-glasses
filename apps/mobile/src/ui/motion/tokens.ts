import { Easing } from "react-native-reanimated";

export const motion = {
  EASE_OUT: Easing.bezier(0.23, 1, 0.32, 1),
  EASE_IN_OUT: Easing.bezier(0.77, 0, 0.175, 1),
  EASE_SHEET: Easing.bezier(0.32, 0.72, 0, 1),
  PRESS: 100,
  PRESS_SCALE: 0.97,
  PRESS_RELEASE: 160,
  SMALL: 180,
  ENTER: 240,
  EXIT: 160,
  SPRING_SETTLE: { duration: 400, dampingRatio: 1 },
  SPRING_SNAP: { duration: 400, dampingRatio: 0.8 },
  SPRING_PANEL: { duration: 300, dampingRatio: 0.8 },
  BREATH: 1600,
};
