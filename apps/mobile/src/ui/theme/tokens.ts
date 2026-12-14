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

export const layout = StyleSheet.create({
  grow: { flex: 1, minWidth: 0 },
  row: { flexDirection: "row", alignItems: "center", gap: 11 },
  center: { alignItems: "center", justifyContent: "center" },
  stack: { gap: 12 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  panel: {
    backgroundColor: colors.panel,
    boxShadow: colors.shadow,
    borderRadius: 24,
    padding: 17,
    gap: 12,
  },
  field: { backgroundColor: colors.fog, borderRadius: 24, paddingHorizontal: 16, minHeight: 48 },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  input: { fontSize: 16, color: colors.ink, paddingVertical: 8 },
  pad: { paddingHorizontal: 22 },
  page: { flex: 1, backgroundColor: colors.paper },
  circle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
});
