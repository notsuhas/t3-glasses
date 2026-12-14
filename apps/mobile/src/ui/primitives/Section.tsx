import { Children, isValidElement, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { colors, layout, radius, space } from "../theme/tokens.ts";
import { Text } from "./Text.tsx";

interface ISection {
  title?: string | undefined;
  note?: string | undefined;
  children: ReactNode;
  action?: ReactNode;
  flat?: boolean;
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  panel: {
    paddingHorizontal: space.lg,
    borderRadius: radius.group,
    borderCurve: "continuous",
    backgroundColor: colors.panel,
    overflow: "hidden",
  },
  note: { paddingHorizontal: space.xs },
});

export function Section(props: ISection) {
  const { title, note, children, action, flat } = props;
  const rows = flat ? null : Children.toArray(children);

  return (
    <View style={styles.section}>
      {title && (
        <View style={layout.row}>
          <Text accessibilityRole="header" kind="section" style={layout.grow}>
            {title}
          </Text>
          {action}
        </View>
      )}

      {rows ? (
        <View style={styles.panel}>
          {rows.map((child, index) => (
            <View
              key={isValidElement(child) ? child.key : index}
              style={index < rows.length - 1 ? layout.divider : undefined}
            >
              {child}
            </View>
          ))}
        </View>
      ) : (
        children
      )}

      {note && (
        <Text kind="caption" style={styles.note}>
          {note}
        </Text>
      )}
    </View>
  );
}
