import { StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeOut, LayoutAnimationConfig } from "react-native-reanimated";

import { motion } from "../../../ui/motion/tokens.ts";
import { useReduced } from "../../../ui/motion/use-reduced.ts";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout, radius, space } from "../../../ui/theme/tokens.ts";
import type { TStatus } from "../flow/model.ts";

interface IStatus {
  label: string;
  status: TStatus;
}

const pulse = { from: { opacity: 1 }, "50%": { opacity: 0.3 }, to: { opacity: 1 } };

const dots = { idle: colors.sub, busy: colors.blue, done: colors.ok, error: colors.red };

const styles = StyleSheet.create({
  pill: {
    alignSelf: "center",
    height: 34,
    width: 232,
    borderRadius: radius.pill,
    backgroundColor: colors.fog,
  },
  face: { ...StyleSheet.absoluteFill, gap: space.sm, paddingHorizontal: 14 },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
    transitionProperty: "backgroundColor",
    transitionDuration: motion.SMALL,
  },
});

export function Status(props: IStatus) {
  const { label, status } = props;
  const reduced = useReduced();

  return (
    <View accessibilityRole="text" accessibilityLabel={label} style={styles.pill}>
      <LayoutAnimationConfig skipEntering>
        <Animated.View
          key={label}
          entering={FadeIn.duration(motion.SMALL)}
          exiting={FadeOut.duration(motion.EXIT)}
          style={[layout.row, layout.center, styles.face]}
        >
          <Animated.View
            style={[
              styles.dot,
              {
                backgroundColor: dots[status],
                animationName: status === "busy" && !reduced ? pulse : "none",
                animationDuration: 1200,
                animationIterationCount: "infinite",
              },
            ]}
          />

          <Text kind="caption" color={colors.ink}>
            {label}
          </Text>
        </Animated.View>
      </LayoutAnimationConfig>
    </View>
  );
}
