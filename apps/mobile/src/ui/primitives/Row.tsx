import type { SFSymbol } from "expo-symbols";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";

import { colors, layout } from "../theme/tokens.ts";
import { Icon } from "./Icon.tsx";
import { Text } from "./Text.tsx";

interface IRow {
  label: string;
  detail?: string | undefined;
  icon?: SFSymbol | undefined;
  end?: ReactNode;
  value?: string | undefined;
  onPress?: (() => void) | undefined;
  selected?: boolean | undefined;
  compact?: boolean;
}

export function Row(props: IRow) {
  const { label, detail, icon, end, value, onPress, selected, compact } = props;
  const Wrapper = onPress ? Pressable : View;

  return (
    <Wrapper
      onPress={onPress}
      accessibilityRole={onPress ? "button" : undefined}
      style={[layout.row, { minHeight: compact ? 45 : 58, paddingVertical: compact ? 9 : 12 }]}
    >
      {icon && <Icon name={icon} size={compact ? 20 : 22} />}

      <View style={[layout.grow, { gap: 3 }]}>
        <Text bold>{label}</Text>

        {detail && <Text kind="caption">{detail}</Text>}
      </View>

      {value && (
        <Text kind="caption" style={{ maxWidth: "46%" }}>
          {value}
        </Text>
      )}

      {end}

      {selected && <Icon name="checkmark" color={colors.blue} size={20} />}

      {onPress && selected === undefined && (
        <Icon name="chevron.right" size={15} color={colors.sub} />
      )}
    </Wrapper>
  );
}
