import type { SFSymbol } from "expo-symbols";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";

import { Press } from "../motion/Press.tsx";
import { motion } from "../motion/tokens.ts";
import { colors, layout, space } from "../theme/tokens.ts";
import { Icon } from "./Icon.tsx";
import { Text } from "./Text.tsx";

interface IRow {
  label: string;
  detail?: string | undefined;
  icon?: SFSymbol | undefined;
  end?: ReactNode;
  value?: string | undefined;
  onPress?: (() => void) | undefined;
  selected?: boolean | undefined;
  compact?: boolean;
}

const styles = StyleSheet.create({
  regular: { ...layout.row, minHeight: 58, paddingVertical: space.md },
  compact: { ...layout.row, minHeight: 46, paddingVertical: space.sm },
  copy: { ...layout.grow, gap: 3 },
  value: { maxWidth: "44%", textAlign: "right", flexShrink: 1 },
  mark: { ...layout.center, width: 20 },
  highlight: { marginHorizontal: -space.lg },
});

const mark = {
  transitionProperty: "opacity",
  transitionDuration: motion.SMALL,
} satisfies React.ComponentProps<typeof Animated.View>["style"];

const hidden = { opacity: 0 };

const selectedState = { selected: true };
const unselectedState = { selected: false };

export function Row(props: IRow) {
  const { label, detail, icon, end, value, onPress, selected, compact } = props;
  const style = compact ? styles.compact : styles.regular;
  const state = selected === undefined ? undefined : selected ? selectedState : unselectedState;

  const content = (
    <>
      {icon && <Icon name={icon} size={compact ? 20 : 22} />}

      <View style={styles.copy}>
        <Text>{label}</Text>

        {detail && <Text kind="caption">{detail}</Text>}
      </View>

      {value && (
        <Text kind="caption" style={styles.value}>
          {value}
        </Text>
      )}

      {end}

      {selected !== undefined && (
        <Animated.View style={[styles.mark, mark, !selected && hidden]}>
          <Icon name="checkmark" color={colors.blue} size={18} />
        </Animated.View>
      )}

      {onPress && selected === undefined && (
        <Icon name="chevron.right" size={14} color={colors.sub} />
      )}
    </>
  );

  if (!onPress)
    return (
      <View style={style} accessible={!!state} accessibilityState={state}>
        {content}
      </View>
    );

  return (
    <Press
      feedback="row"
      highlightStyle={styles.highlight}
      onPress={onPress}
      accessibilityState={state}
      style={style}
    >
      {content}
    </Press>
  );
}
