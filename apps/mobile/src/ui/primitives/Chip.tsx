import type { SFSymbol } from "expo-symbols";
import { StyleSheet, View } from "react-native";

import { Press } from "../motion/Press.tsx";
import { colors, layout, radius, space } from "../theme/tokens.ts";
import { Icon } from "./Icon.tsx";
import { Text } from "./Text.tsx";

interface IChip {
  label: string;
  accessibilityLabel?: string;
  icon?: SFSymbol;
  tone?: "tint" | "danger" | "muted" | "normal";
  onPress?: (() => void) | undefined;
}

const styles = StyleSheet.create({
  chip: {
    ...layout.row,
    gap: 6,
    maxWidth: "100%",
    alignSelf: "center",
    borderRadius: radius.pill,
    paddingHorizontal: space.md,
    paddingVertical: 7,
  },
  label: { flexShrink: 1, fontWeight: "500" },
  tint: { backgroundColor: colors.ice },
  danger: { backgroundColor: colors.rose },
  muted: { backgroundColor: colors.fog, paddingHorizontal: space.sm, paddingVertical: space.xs },
  normal: { backgroundColor: colors.fog },
  touch: { minHeight: 34 },
});

const inks = { tint: colors.blue, danger: colors.red, muted: colors.sub, normal: colors.ink };

export function Chip(props: IChip) {
  const { label, accessibilityLabel = label, icon, tone = "normal", onPress } = props;

  const content = (
    <>
      {icon && <Icon name={icon} size={15} color={inks[tone]} />}

      <Text kind={tone === "muted" ? "fine" : "caption"} color={inks[tone]} style={styles.label}>
        {label}
      </Text>
    </>
  );

  if (!onPress) return <View style={[styles.chip, styles[tone]]}>{content}</View>;

  return (
    <Press
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      hitSlop={5}
      style={[styles.chip, styles[tone], styles.touch]}
    >
      {content}
    </Press>
  );
}
