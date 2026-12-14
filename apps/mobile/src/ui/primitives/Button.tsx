import type { SFSymbol } from "expo-symbols";
import { StyleSheet } from "react-native";

import { Press } from "../motion/Press.tsx";
import { colors, layout, radius, space } from "../theme/tokens.ts";
import { Icon } from "./Icon.tsx";
import { Text } from "./Text.tsx";

interface IButton {
  label: string;
  icon?: SFSymbol;
  tone?: "primary" | "soft" | "danger" | "link";
  onPress: () => void;
  disabled?: boolean;
}

const styles = StyleSheet.create({
  base: {
    ...layout.row,
    ...layout.center,
    gap: space.sm,
    minHeight: 54,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    borderRadius: radius.pill,
  },
  primary: { backgroundColor: colors.active },
  soft: { backgroundColor: colors.fog },
  danger: { backgroundColor: colors.rose },
  link: { minHeight: 44, paddingHorizontal: 0 },
  label: { flexShrink: 1 },
  disabled: { opacity: 0.5 },
});

const foreground = { primary: colors.ink, soft: colors.ink, danger: colors.red, link: colors.blue };

export function Button(props: IButton) {
  const { label, icon, tone = "primary", onPress, disabled } = props;
  const color = foreground[tone];

  return (
    <Press
      disabled={disabled}
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.base, styles[tone], disabled && styles.disabled]}
    >
      {icon && <Icon name={icon} size={19} color={color} />}

      <Text
        bold
        center
        kind={tone === "link" ? "body" : "reply"}
        color={color}
        style={styles.label}
      >
        {label}
      </Text>
    </Press>
  );
}
