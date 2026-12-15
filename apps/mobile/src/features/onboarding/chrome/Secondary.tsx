import { StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeOut, LayoutAnimationConfig } from "react-native-reanimated";

import { Press } from "../../../ui/motion/Press.tsx";
import { motion } from "../../../ui/motion/tokens.ts";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";
import { LINK_ROW } from "./metrics.ts";

interface ISecondary {
  links: string[];
  note: string;
  onLink: (index: number) => void;
}

const styles = StyleSheet.create({
  slot: { height: LINK_ROW },
  content: { ...StyleSheet.absoluteFill, gap: 28 },
  link: { minHeight: LINK_ROW, justifyContent: "center", paddingHorizontal: 6 },
});

const enter = FadeIn.duration(motion.SMALL).easing(motion.EASE_OUT);
const leave = FadeOut.duration(motion.EXIT).easing(motion.EASE_OUT);

// Fixed height, so the primary button above it never moves between steps.
export function Secondary(props: ISecondary) {
  const { links, note, onLink } = props;

  return (
    <View style={styles.slot}>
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
    </View>
  );
}
