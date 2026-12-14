import {
  BlurMask,
  Canvas,
  Group,
  RoundedRect,
  SweepGradient,
  rect,
  rrect,
  select,
  vec,
} from "@shopify/react-native-skia";
import { useEffect, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import {
  useDerivedValue,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

import type { TOrbState } from "../../ui/art/orb/state.ts";
import { useOrbMotion } from "../../ui/art/orb/use-motion.ts";
import { motion } from "../../ui/motion/tokens.ts";
import { useReduced } from "../../ui/motion/use-reduced.ts";
import { layout } from "../../ui/theme/tokens.ts";

interface IHalo {
  children: ReactNode;
  state?: TOrbState;
  level?: SharedValue<number> | undefined;
}

const SCREEN_RADIUS = 55;

// Stroke stack from AppleIntelligenceGlowEffect (MIT, github.com/jacobamobin/AppleIntelligenceGlowEffect); blur is sigma.
const LAYERS = [
  { key: "edge0", width: 5, blur: 0 },
  { key: "edge1", width: 9, blur: 2 },
  { key: "edge2", width: 11, blur: 6 },
  { key: "edge3", width: 15, blur: 8 },
] as const;

const GLOW = [
  "rgba(0,150,255,1)",
  "rgba(136,111,255,1)",
  "rgba(243,117,251,1)",
  "rgba(31,112,250,1)",
  "rgba(0,215,197,1)",
  "rgba(0,150,255,1)",
];

function inset(width: number, height: number, stroke: number) {
  "worklet";

  const radius = SCREEN_RADIUS - stroke / 2;

  return rrect(rect(stroke / 2, stroke / 2, width - stroke, height - stroke), radius, radius);
}

export function Halo(props: IHalo) {
  const { children, state = "listening", level } = props;
  const reduced = useReduced();
  const sim = useOrbMotion({ state, level, reduced });
  const size = useSharedValue({ width: 0, height: 0 });
  const presence = useSharedValue(0);

  useEffect(() => {
    presence.set(withTiming(1, { duration: motion.ENTER, easing: motion.EASE_OUT }));
  }, [presence]);

  const scene = useDerivedValue(() => {
    const { width, height } = size.get();
    const { motion: drive, level: voice, spin, phase } = sim.get();

    return {
      center: vec(width / 2, height / 2),
      transform: [{ rotate: spin + phase * 0.6 }],
      opacity: presence.get() * Math.min(0.5 + 0.3 * drive.glow + 0.45 * voice, 1),
      edge0: inset(width, height, LAYERS[0].width),
      edge1: inset(width, height, LAYERS[1].width),
      edge2: inset(width, height, LAYERS[2].width),
      edge3: inset(width, height, LAYERS[3].width),
    };
  });

  return (
    <View style={layout.grow}>
      {children}

      <Canvas pointerEvents="none" style={StyleSheet.absoluteFill} onSize={size}>
        <Group opacity={select(scene, "opacity")}>
          {LAYERS.map((layer) => (
            <RoundedRect
              key={layer.key}
              rect={select(scene, layer.key)}
              style="stroke"
              strokeWidth={layer.width}
            >
              <SweepGradient
                c={select(scene, "center")}
                origin={select(scene, "center")}
                transform={select(scene, "transform")}
                colors={GLOW}
              />

              {layer.blur > 0 && <BlurMask blur={layer.blur} style="normal" />}
            </RoundedRect>
          ))}
        </Group>
      </Canvas>
    </View>
  );
}
