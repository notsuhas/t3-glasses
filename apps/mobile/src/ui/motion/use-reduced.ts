import { useSyncExternalStore } from "react";
import { AccessibilityInfo } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

const motionEvent = "reduceMotionChanged";
const listeners = new Set<() => void>();

let current: boolean | undefined;

let subscription: ReturnType<typeof AccessibilityInfo.addEventListener> | undefined;

function update(value: boolean) {
  current = value;

  for (const notify of listeners) notify();
}

function subscribe(notify: () => void) {
  listeners.add(notify);

  if (!subscription) {
    subscription = AccessibilityInfo.addEventListener(motionEvent, update);

    void AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (subscription && current === undefined) update(value);
      })
      .catch(() => undefined);
  }

  return () => {
    listeners.delete(notify);

    if (!listeners.size) {
      subscription?.remove();

      subscription = undefined;
      current = undefined;
    }
  };
}

export function useReduced() {
  const initial = useReducedMotion();

  return useSyncExternalStore(
    subscribe,
    () => current ?? initial,
    () => initial,
  );
}
