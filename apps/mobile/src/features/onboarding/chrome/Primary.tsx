import { StyleSheet } from "react-native";
import Animated, { LayoutAnimationConfig } from "react-native-reanimated";

import { Press } from "../../../ui/motion/Press.tsx";
import { motion } from "../../../ui/motion/tokens.ts";
import { colors, radius } from "../../../ui/theme/tokens.ts";
import type { TStatus } from "../flow/model.ts";
import { Face } from "./Face.tsx";

interface IPrimary {
  label: string;
  status: TStatus;
  disabled: boolean;
  onPress: () => void;
}

const styles = StyleSheet.create({
  button: {
    height: 54,
    borderRadius: radius.pill,
    borderCurve: "continuous",
    overflow: "hidden",
    backgroundColor: colors.fog,
  },
  fill: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.active,
    transitionProperty: "opacity",
    transitionDuration: motion.SMALL,
  },
});

// One button for the whole flow: only its fill and face change, never its frame.
export function Primary(props: IPrimary) {
  const { label, status, disabled, onPress } = props;
  const busy = status === "busy";
  const blocked = disabled || busy;

  return (
    <Press
      accessibilityLabel={label}
      accessibilityState={{ disabled: blocked, busy }}
      disabled={blocked}
      onPress={onPress}
      style={styles.button}
    >
      <Animated.View pointerEvents="none" style={[styles.fill, { opacity: disabled ? 0 : 1 }]} />

      <LayoutAnimationConfig skipEntering>
        <Face key={status + label + disabled} label={label} status={status} dimmed={disabled} />
      </LayoutAnimationConfig>
    </Press>
  );
}
