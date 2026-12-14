import { Platform, StyleSheet } from "react-native";

import { colors } from "../../ui/theme/tokens.ts";

const sidebarColors = {
  backdrop: "rgba(6,12,15,1)",
  shade: "rgba(0,0,0,1)",
  edge: "rgba(255,255,255,0.08)",
};

// Matches the iPhone display corner so the radius only shows once the content moves.
const corner = Platform.select({ ios: 55, default: 0 });

export const shell = {
  ratio: 0.85,
  parallax: 0.3,
  ...StyleSheet.create({
    root: { flex: 1, backgroundColor: sidebarColors.backdrop, overflow: "hidden" },
    panel: { ...StyleSheet.absoluteFill, right: undefined },
    shade: { backgroundColor: sidebarColors.shade },
    edge: {
      ...StyleSheet.absoluteFill,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: sidebarColors.edge,
      borderRadius: corner,
      borderCurve: "continuous",
    },
    content: {
      flex: 1,
      overflow: "hidden",
      borderRadius: corner,
      borderCurve: "continuous",
      backgroundColor: colors.paper,
      boxShadow: "0 0 28px rgba(0,0,0,0.55)",
    },
  }),
};
