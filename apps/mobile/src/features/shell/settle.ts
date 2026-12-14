// Thresholds from react-native-drawer-layout, the drawer React Navigation ships.
export const swipe = { edge: 32, minOffset: 5, minDistance: 60, minVelocity: 500 };

const resistance = 0.55;

export function settleTarget(translation: number, velocity: number, progress: number): 0 | 1 {
  "worklet";

  const flung = Math.abs(translation) > swipe.minOffset && Math.abs(velocity) > swipe.minVelocity;

  if (!flung && Math.abs(translation) <= swipe.minDistance) return progress > 0.5 ? 1 : 0;

  return (velocity === 0 ? translation : velocity) > 0 ? 1 : 0;
}

export function follow(raw: number) {
  "worklet";

  if (raw <= 1) return Math.max(raw, 0);

  const over = raw - 1;

  return 1 + (over * resistance) / (1 + over * resistance);
}

export function startedOpening(previous: number, value: number) {
  "worklet";

  return previous <= 0 && value > 0;
}

export function arrived(previous: number, value: number, target: number) {
  "worklet";

  return target >= 0 && previous !== target && (previous - target) * (value - target) <= 0;
}
