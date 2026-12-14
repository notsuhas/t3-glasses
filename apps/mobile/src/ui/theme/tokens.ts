import { StyleSheet } from "react-native";

export const colors = {
  ink: "rgba(248,250,255,1)",
  sub: "rgba(170,178,190,1)",
  paper: "rgba(14,15,18,1)",
  fog: "rgba(36,39,45,1)",
  blue: "rgba(64,148,255,1)",
  ice: "rgba(18,42,74,1)",
  rose: "rgba(72,24,30,1)",
  red: "rgba(255,105,115,1)",
  ok: "rgba(70,200,140,1)",
  line: "rgba(239,246,255,0.09)",
  highlight: "rgba(255,255,255,0.11)",
  panel: "rgba(28,31,37,1)",
  active: "rgba(0,100,224,1)",
  violet: "rgba(151,110,255,1)",
  dim: "rgba(26,33,44,0.45)",
  clear: "rgba(0,0,0,0)",
  shadow: "0 6px 30px rgba(0,0,0,0.4)",
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24 };

export const radius = { control: 12, group: 20, card: 24, glass: 32, pill: 999 };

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
    borderRadius: radius.card,
    paddingHorizontal: space.lg,
    minHeight: 48,
  },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  input: { fontSize: 17, color: colors.ink, paddingVertical: space.sm },
  pad: { paddingHorizontal: space.xl },
  page: { flex: 1, backgroundColor: colors.paper },
  circle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
});
