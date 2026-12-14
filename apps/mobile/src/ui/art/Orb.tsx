import { Canvas, Fill, Shader } from "@shopify/react-native-skia";
import { useLayoutEffect, useRef } from "react";
import { PixelRatio, StyleSheet } from "react-native";
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

import { motion } from "../motion/tokens.ts";
import { useReduced } from "../motion/use-reduced.ts";
import { orbUniforms } from "./orb/motion.ts";
import { orbEffect } from "./orb/shader.ts";
import { deriveOrbState, type TOrbState } from "./orb/state.ts";
import { useOrbMotion } from "./orb/use-motion.ts";

interface IOrb {
  size: number;
  state?: TOrbState;
  level?: SharedValue<number> | undefined;
  reduced?: boolean;
  wave?: boolean;
  thinking?: boolean;
}

// FLIP: a new size lands at once in layout, and the canvas scales from the old size into it.
function useResize(size: number, reduced: boolean) {
  const previous = useRef(size);
  const scale = useSharedValue(1);

  useLayoutEffect(() => {
    if (previous.current === size) return;

    const from = previous.current / size;

    previous.current = size;

    if (reduced) return;

    scale.set(from);
    scale.set(withTiming(1, { duration: motion.ENTER, easing: motion.EASE_OUT }));
  }, [size, reduced, scale]);

  return useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
}

export function Orb(props: IOrb) {
  const { size, level, reduced: forced } = props;
  const system = useReduced();
  const reduced = forced ?? system;
  const state = deriveOrbState(props);
  const sim = useOrbMotion({ state, level, reduced });
  const ratio = PixelRatio.get();
  const uniforms = useDerivedValue(() => orbUniforms(sim.get(), size, ratio, reduced));
  const resize = useResize(size, reduced);

  return (
    <Animated.View pointerEvents="none" style={[styles.orb, { width: size, height: size }, resize]}>
      <Canvas style={StyleSheet.absoluteFill}>
        <Fill>
          <Shader source={orbEffect} uniforms={uniforms} />
        </Fill>
      </Canvas>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  orb: { alignSelf: "center" },
});
