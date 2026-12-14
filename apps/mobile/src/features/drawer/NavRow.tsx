import type { SFSymbol } from "expo-symbols";
import { View } from "react-native";

import { Press } from "../../ui/motion/Press.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors } from "../../ui/theme/tokens.ts";
import { rows } from "./styles.ts";

interface INavRow {
  icon: SFSymbol;
  label: string;
  onPress: () => void;
  badge?: number | undefined;
  hint?: string | undefined;
}

export function NavRow(props: INavRow) {
  const { icon, label, onPress, badge, hint } = props;

  return (
    <Press
      feedback="row"
      style={rows.nav}
      onPress={onPress}
      accessibilityLabel={hint ? `${label}, ${hint}` : label}
    >
      <Icon name={icon} size={22} />

      <Text kind="section" style={rows.label} numberOfLines={1}>
        {label}
      </Text>

      {badge ? (
        <View style={rows.badge}>
          <Text kind="fine" color={colors.blue}>
            {badge}
          </Text>
        </View>
      ) : null}
    </Press>
  );
}
