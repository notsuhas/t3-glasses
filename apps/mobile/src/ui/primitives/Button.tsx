import type { SFSymbol } from "expo-symbols";
import { Pressable } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { motion } from "../motion/tokens.ts";
import { colors, layout } from "../theme/tokens.ts";
import { Icon } from "./Icon.tsx";
import { Text } from "./Text.tsx";

const Surface = Animated.createAnimatedComponent(Pressable);

interface IButton {
  label: string;
  icon?: SFSymbol;
  tone?: "primary" | "soft" | "danger" | "link";
  onPress: () => void;
  disabled?: boolean;
}

const background = {
  primary: colors.active,
  soft: colors.fog,
  danger: colors.rose,
  link: colors.clear,
};

const foreground = { primary: colors.ink, soft: colors.ink, danger: colors.red, link: colors.blue };

export function Button(props: IButton) {
  const { label, icon, tone = "primary", onPress, disabled } = props;
  const link = tone === "link";
  const color = foreground[tone];

  const opacity = useSharedValue(1);

  const feedback = useAnimatedStyle(() => ({ opacity: disabled ? 0.55 : opacity.get() }));

  function press(value: number) {
    opacity.set(withTiming(value, { duration: motion.PRESS, easing: motion.EASE_OUT }));
  }

  return (
    <Surface
      onPressIn={() => press(0.55)}
      onPressOut={() => press(1)}
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      hitSlop={4}
      style={[
        layout.row,
        layout.center,
        {
          minHeight: link ? 26 : 54,
          paddingHorizontal: link ? 0 : 12,
          backgroundColor: background[tone],
          borderRadius: 32,
        },
        feedback,
      ]}
    >
      {icon && <Icon name={icon} size={19} color={color} />}

      <Text bold center kind={link ? "body" : "reply"} color={color}>
        {label}
      </Text>
    </Surface>
  );
}
