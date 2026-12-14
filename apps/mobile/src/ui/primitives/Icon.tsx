import { SymbolView, type SFSymbol } from "expo-symbols";
import { memo, useMemo } from "react";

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

  return (
    <SymbolView
      name={symbol}
      accessible={false}
      pointerEvents="none"
      size={size}
      tintColor={color}
    />
  );
});
