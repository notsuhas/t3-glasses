import { SymbolView, type SFSymbol } from "expo-symbols";

import { symbols } from "../theme/symbols.ts";
import { colors } from "../theme/tokens.ts";

interface IIcon {
  name: SFSymbol;
  size?: number;
  color?: string | undefined;
}

export function Icon(props: IIcon) {
  const { name, size = 22, color = colors.ink } = props;

  return (
    <SymbolView
      name={{ ios: name, android: symbols[name] ?? "circle" }}
      size={size}
      tintColor={color}
      style={{ width: size + 2, height: size + 2 }}
    />
  );
}
