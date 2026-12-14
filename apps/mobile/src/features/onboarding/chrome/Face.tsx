import { ActivityIndicator, StyleSheet } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { motion } from "../../../ui/motion/tokens.ts";
import { Icon } from "../../../ui/primitives/Icon.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout, space } from "../../../ui/theme/tokens.ts";
import type { TStatus } from "../flow/model.ts";

interface IFace {
  label: string;
  status: TStatus;
  dimmed: boolean;
}

const styles = StyleSheet.create({
  face: { ...StyleSheet.absoluteFill, gap: space.sm },
});

const enter = FadeIn.duration(motion.SMALL).easing(motion.EASE_OUT);
const leave = FadeOut.duration(motion.EXIT).easing(motion.EASE_OUT);

export function Face(props: IFace) {
  const { label, status, dimmed } = props;
  const color = dimmed ? colors.sub : colors.ink;

  return (
    <Animated.View
      pointerEvents="none"
      entering={enter}
      exiting={leave}
      style={[layout.row, layout.center, styles.face]}
    >
      {status === "busy" && <ActivityIndicator color={color} />}

      {status === "done" && <Icon name="checkmark" size={18} color={color} />}

      <Text bold kind="reply" color={color} numberOfLines={1}>
        {label}
      </Text>
    </Animated.View>
  );
}
