import { memo, useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { Presets } from "react-native-pulsar";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { Press } from "../../ui/motion/Press.tsx";
import { motion } from "../../ui/motion/tokens.ts";
import { useReduced } from "../../ui/motion/use-reduced.ts";
import { Chip } from "../../ui/primitives/Chip.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout, radius, space } from "../../ui/theme/tokens.ts";

interface IOption {
  label: string;
  detail?: string | undefined;
  tag?: string | undefined;
  selected: boolean;
  drillIn?: boolean;
  disabled?: boolean;
  value: string;
  onSelect: (value: string) => void;
}

const styles = StyleSheet.create({
  row: { minHeight: 58, paddingVertical: space.md, paddingHorizontal: space.lg },
  highlight: { borderRadius: radius.control },
  fill: { ...StyleSheet.absoluteFill, borderRadius: radius.control, backgroundColor: colors.blue },
  detail: { gap: 3 },
  mark: { width: 22 },
});

export const Option = memo(function Option(props: IOption) {
  const { label, detail, tag, selected, drillIn, disabled, value, onSelect } = props;
  const reduced = useReduced();
  const progress = useSharedValue(Number(selected));

  useEffect(() => {
    progress.set(withTiming(Number(selected), { duration: motion.SMALL, easing: motion.EASE_OUT }));
  }, [progress, selected]);

  const fill = useAnimatedStyle(() => ({ opacity: 0.14 * progress.get() }));

  const mark = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ scale: reduced ? 1 : 0.75 + progress.get() * 0.25 }],
  }));

  function choose() {
    if (!selected || drillIn) Presets.System.selection();

    onSelect(value);
  }

  return (
    <Press
      feedback="row"
      accessibilityRole={drillIn ? "button" : "radio"}
      accessibilityState={{
        selected,
        checked: drillIn ? undefined : selected,
        disabled: !!disabled,
      }}
      disabled={!!disabled}
      onPress={choose}
      style={[layout.row, styles.row]}
      highlightStyle={styles.highlight}
    >
      <Animated.View pointerEvents="none" style={[styles.fill, fill]} />

      <Animated.View style={[styles.mark, mark]}>
        <Icon name="checkmark" color={colors.blue} size={20} />
      </Animated.View>

      <View style={[layout.grow, styles.detail]}>
        <Text bold>{label}</Text>
        {!!detail && <Text kind="caption">{detail}</Text>}
      </View>

      {!!tag && <Chip tone="muted" label={tag} />}
      {drillIn && <Icon name="chevron.right" color={colors.sub} size={15} />}
    </Press>
  );
});
