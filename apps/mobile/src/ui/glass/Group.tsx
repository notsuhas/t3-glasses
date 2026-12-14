import { GlassContainer } from "expo-glass-effect";
import { View, type ViewProps } from "react-native";

import { supportsGlass } from "./context.ts";

interface IGroup extends ViewProps {
  spacing?: number;
}

export function Group(props: IGroup) {
  const { spacing = 8, ...rest } = props;

  if (!supportsGlass) return <View {...rest} />;

  return <GlassContainer {...rest} spacing={spacing} />;
}
