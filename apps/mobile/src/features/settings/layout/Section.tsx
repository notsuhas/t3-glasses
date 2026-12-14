import { Children, isValidElement, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";

interface ISection {
  title?: string | undefined;
  note?: string | undefined;
  children: ReactNode;
  action?: ReactNode;
  flat?: boolean;
  iconRows?: boolean;
}

const styles = StyleSheet.create({
  section: { gap: 7 },
  inset: { paddingHorizontal: 16 },
  label: { fontSize: 13, lineHeight: 18 },
  panel: {
    backgroundColor: colors.panel,
    borderRadius: 16,
    borderCurve: "continuous",
    overflow: "hidden",
  },
  insetSeparator: { marginStart: 55 },
  separator: { marginStart: 16 },
});

export function Section(props: ISection) {
  const { title, note, children, action, flat, iconRows } = props;
  const rows = flat ? [] : Children.toArray(children);

  return (
    <View style={styles.section}>
      {title && (
        <View style={[layout.row, styles.inset]}>
          <Text accessibilityRole="header" kind="caption" style={[layout.grow, styles.label]}>
            {title.toLocaleUpperCase()}
          </Text>

          {action}
        </View>
      )}

      {flat ? (
        children
      ) : (
        <View style={styles.panel}>
          {rows.map((row, index) => (
            <View key={isValidElement(row) ? row.key : index}>
              {index > 0 && (
                <View
                  style={[layout.divider, iconRows ? styles.insetSeparator : styles.separator]}
                />
              )}
              {row}
            </View>
          ))}
        </View>
      )}

      {note && (
        <Text kind="caption" style={[styles.inset, styles.label]}>
          {note}
        </Text>
      )}
    </View>
  );
}
