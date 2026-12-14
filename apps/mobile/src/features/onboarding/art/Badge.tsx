import type { SFSymbol } from "expo-symbols";
import { StyleSheet, View } from "react-native";
import Animated, { FadeOut, Keyframe, LayoutAnimationConfig } from "react-native-reanimated";

import { motion } from "../../../ui/motion/tokens.ts";
import { Icon } from "../../../ui/primitives/Icon.tsx";
import { colors, layout, radius } from "../../../ui/theme/tokens.ts";
import type { TStatus } from "../flow/model.ts";
import { Float } from "./Float.tsx";
import { Rings } from "./Rings.tsx";

interface IBadge {
  icon: SFSymbol;
  status?: TStatus;
}

const SIZE = 88;

const tones = {
  idle: { fill: colors.ice, ink: colors.blue },
  busy: { fill: colors.ice, ink: colors.blue },
  done: { fill: "rgba(24,64,48,1)", ink: colors.ok },
  error: { fill: colors.rose, ink: colors.red },
};

const overlays: TStatus[] = ["done", "error"];

function glyphFor(status: TStatus, icon: SFSymbol): SFSymbol {
  switch (status) {
    case "done":
      return "checkmark";
    case "error":
      return "exclamationmark";
    case "idle":
    case "busy":
      return icon;
    default: {
      const never: never = status;

      return never;
    }
  }
}

const pop = new Keyframe({
  0: { opacity: 0, transform: [{ scale: 0.9 }] },
  100: { opacity: 1, transform: [{ scale: 1 }], easing: motion.EASE_OUT },
}).duration(motion.ENTER);

const styles = StyleSheet.create({
  frame: { width: SIZE * 1.8, height: SIZE * 1.8 },
  disc: { width: SIZE, height: SIZE, borderRadius: radius.pill },
  tone: {
    ...StyleSheet.absoluteFill,
    transitionProperty: "opacity",
    transitionDuration: motion.SMALL,
  },
  glyph: { ...StyleSheet.absoluteFill },
});

export function Badge(props: IBadge) {
  const { icon, status = "idle" } = props;
  const glyph = glyphFor(status, icon);

  return (
    <View style={[layout.center, styles.frame]}>
      {status === "busy" && <Rings size={SIZE} />}

      <Float>
        <View style={[layout.center, styles.disc, { backgroundColor: tones.idle.fill }]}>
          {overlays.map((tone) => (
            <Animated.View
              key={tone}
              style={[
                styles.disc,
                styles.tone,
                { backgroundColor: tones[tone].fill, opacity: status === tone ? 1 : 0 },
              ]}
            />
          ))}

          <LayoutAnimationConfig skipEntering>
            <Animated.View
              key={glyph}
              entering={pop}
              exiting={FadeOut.duration(motion.EXIT)}
              style={[layout.center, styles.glyph]}
            >
              <Icon name={glyph} size={40} color={tones[status].ink} />
            </Animated.View>
          </LayoutAnimationConfig>
        </View>
      </Float>
    </View>
  );
}
