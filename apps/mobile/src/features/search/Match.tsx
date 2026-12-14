import { StyleSheet } from "react-native";

import { Text } from "../../ui/primitives/Text.tsx";
import { colors } from "../../ui/theme/tokens.ts";

interface IMatch {
  value: string;
  query: string;
  heading?: boolean;
}

const styles = StyleSheet.create({
  label: { flexShrink: 1 },
  highlight: { backgroundColor: colors.ice, color: colors.ink, fontWeight: "600" },
});

export function Match(props: IMatch) {
  const { value, query, heading } = props;
  const kind = heading ? "section" : "body";
  const words = query.match(/[\p{L}\p{N}]+/gu) ?? [];
  const parts = query ? value.split(/([\p{L}\p{N}]+)/gu) : [value];

  return (
    <Text
      kind={kind}
      color={heading ? colors.ink : colors.sub}
      numberOfLines={heading ? 2 : 3}
      style={styles.label}
    >
      {parts.map((part, index) => {
        const lower = part.toLowerCase();
        const match = words.find((word) => lower.includes(word));

        if (!match) return part;

        const start = lower.indexOf(match);
        const end = start + match.length;

        return (
          <Text key={index} kind={kind} color={heading ? colors.ink : colors.sub}>
            {part.slice(0, start)}
            <Text kind={kind} style={styles.highlight}>
              {part.slice(start, end)}
            </Text>
            {part.slice(end)}
          </Text>
        );
      })}
    </Text>
  );
}
