import { Children, type ReactNode } from "react";
import { View } from "react-native";

import { colors, layout } from "../theme/tokens.ts";
import { Text } from "./Text.tsx";

interface ISection {
  title?: string | undefined;
  note?: string | undefined;
  children: ReactNode;
  action?: ReactNode;
  flat?: boolean;
}

export function Section(props: ISection) {
  const { title, note, children, action, flat } = props;
  const rows = Children.toArray(children);

  return (
    <View style={{ gap: 10 }}>
      {title && (
        <View style={layout.row}>
          <Text kind="section" style={layout.grow}>
            {title}
          </Text>

          {action}
        </View>
      )}

      {flat ? (
        children
      ) : (
        <View style={{ paddingHorizontal: 16, borderRadius: 23, backgroundColor: colors.panel }}>
          {rows.map((child, index) => (
            <View key={index} style={index < rows.length - 1 ? layout.divider : undefined}>
              {child}
            </View>
          ))}
        </View>
      )}

      {note && <Text kind="caption">{note}</Text>}
    </View>
  );
}
