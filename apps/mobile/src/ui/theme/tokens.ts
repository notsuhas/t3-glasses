import { Platform, StyleSheet } from "react-native";

export const colors = {
  ink: "rgba(248,250,255,1)",
  sub: "rgba(163,170,174,1)",
  paper: "rgba(10,19,23,1)",
  sidebar: "rgba(6,12,15,1)",
  chrome: "rgba(10,19,23,0.92)",
  fog: "rgba(35,43,46,1)",
  blue: "rgba(38,148,254,1)",
  ice: "rgba(18,42,74,1)",
  rose: "rgba(51,20,29,1)",
  red: "rgba(255,99,115,1)",
  ok: "rgba(70,200,140,1)",
  line: "rgba(255,255,255,0.08)",
  highlight: "rgba(255,255,255,0.11)",
  panel: "rgba(25,33,37,1)",
  active: "rgba(0,100,224,1)",
  violet: "rgba(151,110,255,1)",
  dim: "rgba(10,19,23,0.45)",
  track: "rgba(53,72,85,1)",
  clear: "rgba(0,0,0,0)",
  // Paper at zero alpha, so fades into the page never pass through black.
  fade: "rgba(10,19,23,0)",
  shadow: "0 6px 30px rgba(0,0,0,0.4)",
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24 };

export const radius = {
  control: 14,
  group: 20,
  card: 20,
  glass: 32,
  pill: 999,
  screen: Platform.select({ ios: 55, default: 0 }),
};

export const layout = StyleSheet.create({
  grow: { flex: 1, minWidth: 0 },
  row: { flexDirection: "row", alignItems: "center", gap: space.md },
  center: { alignItems: "center", justifyContent: "center" },
  stack: { gap: space.md },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  panel: {
    backgroundColor: colors.panel,
    boxShadow: colors.shadow,
    borderCurve: "continuous",
    borderRadius: radius.card,
    padding: space.lg,
    gap: space.md,
  },
  field: {
    backgroundColor: colors.fog,
    borderRadius: 24,
    paddingHorizontal: space.lg,
    minHeight: 48,
  },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  input: { fontSize: 17, color: colors.ink, paddingVertical: space.sm },
  pad: { paddingHorizontal: space.xl },
  page: { flex: 1, backgroundColor: colors.paper },
  circle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
});
