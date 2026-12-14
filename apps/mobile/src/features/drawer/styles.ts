import { StyleSheet } from "react-native";

import { colors } from "../../ui/theme/tokens.ts";

const bleed = 12;

export const rows = StyleSheet.create({
  nav: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    minHeight: 50,
    marginHorizontal: -bleed,
    paddingHorizontal: bleed,
    borderRadius: 14,
    borderCurve: "continuous",
    overflow: "hidden",
  },
  thread: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 44,
    marginHorizontal: -bleed,
    paddingHorizontal: bleed,
    borderRadius: 12,
    borderCurve: "continuous",
    overflow: "hidden",
  },
  active: { backgroundColor: colors.fog },
  label: { flex: 1, minWidth: 0, fontWeight: "500" },
  title: { flex: 1, minWidth: 0 },
  tag: { backgroundColor: colors.fog, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.ice,
  },
});
