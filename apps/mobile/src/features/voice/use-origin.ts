import { useEffect, type ComponentRef, type RefObject } from "react";
import type { View } from "react-native";

interface IVoiceFrame {
  x: number;
  y: number;
  width: number;
  height: number;
}

type TOrbRef = RefObject<ComponentRef<typeof View> | null>;

let homeOrb: TOrbRef | undefined;

export function useVoiceOrigin(ref: TOrbRef) {
  useEffect(() => {
    homeOrb = ref;

    return () => {
      if (homeOrb === ref) homeOrb = undefined;
    };
  }, [ref]);
}

export function measureVoiceOrigin(onMeasure: (frame?: IVoiceFrame) => void) {
  const target = homeOrb?.current;

  if (!target) {
    onMeasure();

    return;
  }

  let settled = false;

  const fallback = requestAnimationFrame(() => finish());

  function finish(frame?: IVoiceFrame) {
    if (settled) return;

    settled = true;
    cancelAnimationFrame(fallback);
    onMeasure(frame);
  }

  target.measureInWindow((x, y, width, height) => {
    finish(width > 0 && height > 0 ? { x, y, width, height } : undefined);
  });
}
