import type { SFSymbol } from "expo-symbols";
import { Pressable } from "react-native";

import { colors, layout } from "../theme/tokens.ts";
import { Icon } from "./Icon.tsx";
import { Text } from "./Text.tsx";

interface IChip {
  label: string;
  icon?: SFSymbol;
  tone?: "tint" | "danger" | "muted" | "normal";
  onPress?: (() => void) | undefined;
}

const fills = { tint: colors.ice, danger: colors.rose, muted: colors.fog, normal: colors.fog };
const inks = { tint: colors.blue, danger: colors.red, muted: colors.sub, normal: colors.ink };

export function Chip(props: IChip) {
  const { label, icon, tone = "normal", onPress } = props;
  const small = tone === "muted";

  return (
    <Pressable
      accessibilityRole={onPress ? "button" : "text"}
      disabled={!onPress}
      onPress={onPress}
      hitSlop={4}
      style={[
        layout.row,
        {
          gap: 6,
          alignSelf: "center",
          backgroundColor: fills[tone],
          borderRadius: 22,
          paddingHorizontal: small ? 9 : 13,
          paddingVertical: small ? 4 : 7,
        },
      ]}
    >
      {icon && <Icon name={icon} size={15} color={inks[tone]} />}

      <Text kind={small ? "fine" : "caption"} color={inks[tone]}>
        {label}
      </Text>
    </Pressable>
  );
}
