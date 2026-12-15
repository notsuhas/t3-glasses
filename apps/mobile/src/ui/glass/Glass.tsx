import { GlassView } from "expo-glass-effect";
import { useContext } from "react";
import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";

import { colors, radius } from "../theme/tokens.ts";
import { GlassContext, InteractiveGlassContext, supportsGlass } from "./context.ts";
import { SolidButton } from "./SolidButton.tsx";

interface IGlass extends ViewProps {
  tint?: string | undefined;
  interactive?: boolean;
}

const styles = StyleSheet.create({
  shape: { borderRadius: radius.glass, borderCurve: "continuous" },
  solid: { backgroundColor: colors.panel, boxShadow: colors.shadow, overflow: "hidden" },
});

export function Glass(props: IGlass) {
  const { style, tint, interactive = false, children, ...rest } = props;
  const enabled = useContext(GlassContext);
  const shape: StyleProp<ViewStyle> = [styles.shape, style];

  const surface: StyleProp<ViewStyle> = enabled
    ? shape
    : [shape, styles.solid, tint ? { backgroundColor: tint } : null];

  const content = <InteractiveGlassContext value={interactive}>{children}</InteractiveGlassContext>;

  if (interactive && !enabled)
    return (
      <SolidButton {...rest} style={surface}>
        {content}
      </SolidButton>
    );

  if (!supportsGlass)
    return (
      <View {...rest} style={surface}>
        {content}
      </View>
    );

  return (
    <GlassView
      {...rest}
      style={surface}
      colorScheme="dark"
      glassEffectStyle={enabled ? "regular" : "none"}
      isInteractive={interactive}
      {...(tint ? { tintColor: tint } : {})}
    >
      {content}
    </GlassView>
  );
}
