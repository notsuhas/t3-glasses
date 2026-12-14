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
    const listener = AccessibilityInfo.addEventListener(motionEvent, update);

    subscription = listener;

    void AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (subscription === listener && current === undefined) update(value);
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
