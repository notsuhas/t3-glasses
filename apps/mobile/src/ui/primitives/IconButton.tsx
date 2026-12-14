import type { SFSymbol } from "expo-symbols";
import { Pressable } from "react-native";

import { Glass } from "../glass/Glass.tsx";
import { layout } from "../theme/tokens.ts";
import { Icon } from "./Icon.tsx";

interface IIconButton {
  name: SFSymbol;
  label: string;
  onPress: () => void;
  plain?: boolean;
  tint?: string;
}

export function IconButton(props: IIconButton) {
  const { name, label, onPress, plain, tint } = props;

  const action = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={layout.circle}
    >
      <Icon name={name} />
    </Pressable>
  );

  return plain ? (
    action
  ) : (
    <Glass interactive tint={tint}>
      {action}
    </Glass>
  );
}
