import type { ComponentProps } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  cubicBezier,
  FadeIn,
  FadeOut,
  LayoutAnimationConfig,
} from "react-native-reanimated";

import { Press } from "../../../ui/motion/Press.tsx";
import { motion } from "../../../ui/motion/tokens.ts";
import { useReduced } from "../../../ui/motion/use-reduced.ts";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout, space } from "../../../ui/theme/tokens.ts";
import { LINK_ROW } from "./metrics.ts";

interface ISecondary {
  links: string[];
  note: string;
  onLink: (index: number) => void;
}

const styles = StyleSheet.create({
  content: { position: "absolute", left: 0, right: 0, bottom: 0, height: LINK_ROW, gap: 28 },
  link: { minHeight: LINK_ROW, justifyContent: "center", paddingHorizontal: 6 },
});

const slot = {
  overflow: "hidden",
  transitionProperty: "height",
  transitionDuration: motion.ENTER,
  transitionTimingFunction: cubicBezier(0.23, 1, 0.32, 1),
} satisfies ComponentProps<typeof Animated.View>["style"];

const enter = FadeIn.duration(motion.SMALL).easing(motion.EASE_OUT);
const leave = FadeOut.duration(motion.EXIT).easing(motion.EASE_OUT);

// Collapses on steps with nothing below the button, so the button glides down instead of floating.
export function Secondary(props: ISecondary) {
  const { links, note, onLink } = props;
  const reduced = useReduced();
  const empty = links.length === 0 && note === "";

  return (
    <Animated.View
      style={[
        slot,
        { height: empty ? 0 : space.sm + LINK_ROW },
        reduced && { transitionDuration: 0 },
      ]}
    >
      <LayoutAnimationConfig skipEntering>
        <Animated.View
          key={links.join("\n") + note}
          entering={enter}
          exiting={leave}
          style={[layout.row, layout.center, styles.content]}
        >
          {links.map((label, index) => (
            <Press
              key={label}
              accessibilityLabel={label}
              onPress={() => onLink(index)}
              hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
            >
              <View style={styles.link}>
                <Text bold color={colors.blue}>
                  {label}
                </Text>
              </View>
            </Press>
          ))}

          {links.length === 0 && note !== "" && (
            <Text kind="caption" center>
              {note}
            </Text>
          )}
        </Animated.View>
      </LayoutAnimationConfig>
    </Animated.View>
  );
}
