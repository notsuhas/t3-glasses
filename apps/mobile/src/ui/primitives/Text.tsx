import { memo, useMemo } from "react";
import { Text as Label, StyleSheet, type TextProps } from "react-native";

import { colors } from "../theme/tokens.ts";
import { fonts } from "../theme/type.ts";

const styles = StyleSheet.create({
  secondary: { color: colors.sub },
  primary: { color: colors.ink },
  bold: { fontWeight: "600" },
  center: { textAlign: "center" },
});

interface IText extends TextProps {
  kind?: keyof typeof fonts;
  color?: string | undefined;
  bold?: boolean;
  center?: boolean;
}

export const Text = memo(function Text(props: IText) {
  const { kind = "body", color, bold, center, style, ...rest } = props;

  const tint = useMemo(() => (color ? { color } : undefined), [color]);

  return (
    <Label
      {...rest}
      style={[
        fonts[kind],
        kind === "caption" || kind === "fine" ? styles.secondary : styles.primary,
        tint,
        bold && styles.bold,
        center && styles.center,
        style,
      ]}
    />
  );
});
