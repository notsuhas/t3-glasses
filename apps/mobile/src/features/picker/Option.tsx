import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { Presets } from "react-native-pulsar";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { Press } from "../../ui/motion/Press.tsx";
import { motion } from "../../ui/motion/tokens.ts";
import { useReduced } from "../../ui/motion/use-reduced.ts";
import { Chip } from "../../ui/primitives/Chip.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";

interface IOption {
  label: string;
  detail?: string | undefined;
  tag?: string | undefined;
  selected: boolean;
  drillIn?: boolean;
  disabled?: boolean;
  onPress: () => void;
}

const styles = StyleSheet.create({
  row: { minHeight: 60, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 18 },
  fill: { ...StyleSheet.absoluteFill, borderRadius: 18, backgroundColor: colors.ice },
  detail: { gap: 3 },
  mark: { width: 22 },
});

export function Option(props: IOption) {
  const { label, detail, tag, selected, drillIn, disabled, onPress } = props;
  const reduced = useReduced();
  const progress = useSharedValue(Number(selected));

  useEffect(() => {
    progress.set(withTiming(Number(selected), { duration: motion.SMALL, easing: motion.EASE_OUT }));
  }, [progress, selected]);

  const fill = useAnimatedStyle(() => ({ opacity: progress.get() }));

  const mark = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ scale: reduced ? 1 : 0.75 + progress.get() * 0.25 }],
  }));

  function choose() {
    if (!selected || drillIn) Presets.System.selection();

    onPress();
  }

  return (
    <Press
      feedback="row"
      accessibilityRole={drillIn ? "button" : "radio"}
      accessibilityState={{ selected, disabled: !!disabled }}
      disabled={!!disabled}
      onPress={choose}
      style={[layout.row, styles.row]}
      highlightStyle={{ borderRadius: 18 }}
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
}
