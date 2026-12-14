import { GlassView } from "expo-glass-effect";
import { useContext } from "react";
import { View, type ViewStyle, type StyleProp, type ViewProps } from "react-native";

import { colors } from "../theme/tokens.ts";
import { GlassContext } from "./context.ts";

interface IGlass extends ViewProps {
  tint?: string | undefined;
  interactive?: boolean;
}

export function Glass(props: IGlass) {
  const { style, tint, interactive = false, ...rest } = props;
  const enabled = useContext(GlassContext);
  const shape: StyleProp<ViewStyle> = [{ borderRadius: 32, overflow: "hidden" }, style];

  if (!enabled)
    return <View {...rest} style={[shape, { backgroundColor: tint ?? colors.panel }]} />;

  return (
    <GlassView
      {...rest}
      style={shape}
      colorScheme="dark"
      isInteractive={interactive}
      {...(tint ? { tintColor: tint } : {})}
    />
  );
}
