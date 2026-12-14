import { useIsFocused } from "expo-router";
import { useCallback, useEffect } from "react";
import {
  useFrameCallback,
  useSharedValue,
  type FrameInfo,
  type SharedValue,
} from "react-native-reanimated";

import { createOrbSim, speechEnvelope, stepOrb } from "./motion.ts";
import type { TOrbState } from "./state.ts";
import { useCaptureLevel, usePlaybackLevel } from "./use-capture-level.ts";

interface IOrbMotion {
  state: TOrbState;
  level: SharedValue<number> | undefined;
  reduced: boolean;
}

const MAX_DT = 0.05;

// One UI-thread clock per orb; paused while its screen is covered, unregistered on unmount.
export function useOrbMotion(props: IOrbMotion) {
  const { state, level, reduced } = props;
  const focused = useIsFocused();
  const target = useSharedValue(state);
  const calm = useSharedValue(reduced);
  const synth = useSharedValue(false);
  const sim = useSharedValue(createOrbSim(state));
  const mic = useCaptureLevel(state === "listening" && !level);
  const speech = usePlaybackLevel(state === "speaking" && !level);
  const source = level ?? (state === "speaking" ? speech.level : mic);
  const { live } = speech;

  useEffect(() => {
    target.set(state);
    calm.set(reduced);
    synth.set(state === "speaking" && !level);
  }, [state, reduced, level, target, calm, synth]);

  const tick = useCallback(
    (frame: FrameInfo) => {
      "worklet";

      const dt = Math.min((frame.timeSincePreviousFrame ?? 16) / 1000, MAX_DT);
      const current = sim.get();
      const raw = synth.get() && !live.get() ? speechEnvelope(current.time) : source.get();

      sim.set(stepOrb(current, { state: target.get(), raw, dt, calm: calm.get() }));
    },
    [sim, synth, live, source, target, calm],
  );

  const clock = useFrameCallback(tick, false);

  useEffect(() => {
    clock.setActive(focused);
  }, [clock, focused]);

  return sim;
}
