import { SymbolView, type SFSymbol } from "expo-symbols";
import { memo, useMemo } from "react";
import { View } from "react-native";

import { symbols } from "../theme/symbols.ts";
import { colors } from "../theme/tokens.ts";

interface IIcon {
  name: SFSymbol;
  size?: number;
  color?: string | undefined;
}

export const Icon = memo(function Icon(props: IIcon) {
  const { name, size = 22, color = colors.ink } = props;

  const symbol = useMemo(() => ({ ios: name, android: symbols[name] ?? "circle" }), [name]);

  // Hidden so iOS doesn't fold the symbol's built-in name into the parent's label.
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
    >
      <SymbolView name={symbol} accessible={false} size={size} tintColor={color} />
    </View>
  );
});
