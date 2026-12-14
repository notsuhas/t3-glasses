import type { SFSymbol } from "expo-symbols";
import { useContext } from "react";
import { Pressable } from "react-native";

import { InteractiveGlassContext } from "../glass/context.ts";
import { Glass } from "../glass/Glass.tsx";
import { Press } from "../motion/Press.tsx";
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
  const grouped = useContext(InteractiveGlassContext);
  const Target = plain && !grouped ? Press : Pressable;

  const action = (
    <Target
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={layout.circle}
    >
      <Icon name={name} />
    </Target>
  );

  return plain ? (
    action
  ) : (
    <Glass interactive tint={tint}>
      {action}
    </Glass>
  );
}
