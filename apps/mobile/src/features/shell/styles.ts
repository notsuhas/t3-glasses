import { StyleSheet } from "react-native";

import { colors, radius } from "../../ui/theme/tokens.ts";

const sidebarColors = {
  shade: "rgba(0,0,0,1)",
  edge: "rgba(255,255,255,0.08)",
};

export const shell = {
  ratio: 0.85,
  parallax: 0.3,
  ...StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.sidebar, overflow: "hidden" },
    panel: { ...StyleSheet.absoluteFill, right: undefined },
    shade: { backgroundColor: sidebarColors.shade },
    // Matches the iPhone display corner so the radius only shows once the content moves.
    edge: {
      ...StyleSheet.absoluteFill,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: sidebarColors.edge,
      borderRadius: radius.screen,
      borderCurve: "continuous",
    },
    content: {
      flex: 1,
      overflow: "hidden",
      borderRadius: radius.screen,
      borderCurve: "continuous",
      backgroundColor: colors.paper,
      boxShadow: "0 0 28px rgba(0,0,0,0.55)",
    },
  }),
};
