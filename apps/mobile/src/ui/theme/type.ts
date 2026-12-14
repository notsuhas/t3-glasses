import { Platform, StyleSheet } from "react-native";

export const fonts = StyleSheet.create({
  title: { fontSize: 34, lineHeight: 41, letterSpacing: -0.8, fontWeight: "700" },
  heading: { fontSize: 24, lineHeight: 30, letterSpacing: -0.55, fontWeight: "600" },
  section: { fontSize: 18, lineHeight: 24, letterSpacing: -0.4, fontWeight: "600" },
  body: { fontSize: 17, lineHeight: 22, letterSpacing: -0.4 },
  reply: { fontSize: 17, lineHeight: 25, letterSpacing: -0.35 },
  caption: { fontSize: 14, lineHeight: 20, letterSpacing: -0.12 },
  fine: { fontSize: 13, lineHeight: 18, fontWeight: "500" },
  code: {
    fontSize: 14,
    lineHeight: 21,
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }),
  },
  transcript: {
    fontSize: 28,
    lineHeight: 35,
    letterSpacing: -0.6,
    fontWeight: "500",
    textAlign: "center",
  },
});
