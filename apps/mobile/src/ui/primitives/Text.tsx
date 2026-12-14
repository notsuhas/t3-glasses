import { Platform, Text as Label, StyleSheet, type TextProps } from "react-native";

import { colors } from "../theme/tokens.ts";

const fonts = StyleSheet.create({
  title: { fontSize: 33, lineHeight: 39, letterSpacing: -1.25, fontWeight: "600" },
  heading: { fontSize: 23, lineHeight: 29, letterSpacing: -0.75, fontWeight: "600" },
  section: { fontSize: 18, lineHeight: 23, letterSpacing: -0.5, fontWeight: "600" },
  body: { fontSize: 16, lineHeight: 22, letterSpacing: -0.26 },
  reply: { fontSize: 17, lineHeight: 25, letterSpacing: -0.26 },
  caption: { fontSize: 14, lineHeight: 19, letterSpacing: -0.15 },
  fine: { fontSize: 12, lineHeight: 16, fontWeight: "500" },
  code: {
    fontSize: 14,
    lineHeight: 21,
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }),
  },
  transcript: {
    fontSize: 27,
    lineHeight: 35,
    letterSpacing: -0.93,
    fontWeight: "500",
    textAlign: "center",
  },
});

interface IText extends TextProps {
  kind?: keyof typeof fonts;
  color?: string | undefined;
  bold?: boolean;
  center?: boolean;
}

export function Text(props: IText) {
  const {
    kind = "body",
    color = kind === "caption" || kind === "fine" ? colors.sub : colors.ink,
    bold,
    center,
    style,
    ...rest
  } = props;

  return (
    <Label
      {...rest}
      style={[
        fonts[kind],
        { color },
        bold && { fontWeight: "600" },
        center && { textAlign: "center" },
        style,
      ]}
    />
  );
}
