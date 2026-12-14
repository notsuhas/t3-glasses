import type { SFSymbol } from "expo-symbols";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";

import { Press } from "../../../ui/motion/Press.tsx";
import { motion } from "../../../ui/motion/tokens.ts";
import { Icon } from "../../../ui/primitives/Icon.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";

interface IRow {
  label: string;
  detail?: string | undefined;
  icon?: SFSymbol | undefined;
  leading?: ReactNode;
  end?: ReactNode;
  value?: string | undefined;
  onPress?: (() => void) | undefined;
  selected?: boolean | undefined;
  disabled?: boolean | undefined;
  prominent?: boolean | undefined;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 9,
    gap: 12,
  },
  compactControl: { paddingVertical: 0 },
  disabled: { opacity: 0.55 },
  label: { gap: 3 },
  body: { fontSize: 17 },
  value: { fontSize: 17, lineHeight: 22, maxWidth: "42%", textAlign: "right" },
  icon: { width: 27, alignItems: "center" },
  mark: { width: 16, alignItems: "center" },
  hidden: { opacity: 0 },
});

const selectionFeedback = {
  transitionProperty: "opacity",
  transitionDuration: motion.SMALL,
} satisfies React.ComponentProps<typeof Animated.View>["style"];

export function Row(props: IRow) {
  const { label, detail, icon, leading, end, value, onPress, selected, disabled, prominent } =
    props;

  const rowStyle = [styles.row, !!end && !detail && styles.compactControl];

  const contents = (
    <>
      {icon && (
        <View style={styles.icon}>
          <Icon name={icon} size={20} />
        </View>
      )}

      {leading}

      <View style={[layout.grow, styles.label]}>
        <Text kind={prominent ? "heading" : "body"} style={prominent ? undefined : styles.body}>
          {label}
        </Text>

        {detail && <Text kind="caption">{detail}</Text>}
      </View>

      {value ? (
        <Text kind="caption" style={styles.value}>
          {value}
        </Text>
      ) : null}

      {end}

      {selected !== undefined && (
        <Animated.View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.mark, selectionFeedback, !selected && styles.hidden]}
        >
          <Icon name="checkmark" color={colors.blue} size={16} />
        </Animated.View>
      )}

      {onPress && selected === undefined && (
        <Icon name="chevron.right" size={13} color={colors.sub} />
      )}
    </>
  );

  return onPress ? (
    <Press
      feedback="row"
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[rowStyle, disabled && styles.disabled]}
    >
      {contents}
    </Press>
  ) : (
    <View
      style={rowStyle}
      accessible={selected !== undefined}
      accessibilityState={selected === undefined ? undefined : { checked: selected }}
      accessibilityRole={selected === undefined ? undefined : "checkbox"}
    >
      {contents}
    </View>
  );
}
