import type { LegendListRef } from "@legendapp/list/react-native";
import { useEffect, type RefObject } from "react";
import { Pressable, StyleSheet, type ViewProps } from "react-native";
import Animated, {
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { useTranslation } from "../../../i18n/setup.ts";
import { Glass } from "../../../ui/glass/Glass.tsx";
import { motion } from "../../../ui/motion/tokens.ts";
import { useReduced } from "../../../ui/motion/use-reduced.ts";
import { Icon } from "../../../ui/primitives/Icon.tsx";
import { layout } from "../../../ui/theme/tokens.ts";

interface IScrollToEnd {
  list: RefObject<LegendListRef | null>;
}

const timing = { duration: motion.SMALL, easing: motion.EASE_OUT };

const styles = StyleSheet.create({
  dock: { position: "absolute", bottom: "100%", left: 0, right: 0, alignItems: "center" },
  button: { ...layout.center, width: 40, height: 40 },
  shape: { borderRadius: 20, marginBottom: 12 },
});

// Appears once the reader leaves the end, so streaming never drags them back down.
export function ScrollToEnd(props: IScrollToEnd) {
  const { list } = props;
  const { t } = useTranslation();
  const reduced = useReduced();
  const away = useSharedValue(0);

  useEffect(() => {
    const state = list.current?.getState();

    if (!state) return;

    away.set(state.isNearEnd ? 0 : 1);

    return state.listen("isNearEnd", (near) => away.set(withTiming(near ? 0 : 1, timing)));
  }, [list, away]);

  const style = useAnimatedStyle(() => {
    const amount = away.get();

    if (reduced) return { opacity: amount };

    return {
      opacity: amount,
      transform: [{ translateY: (1 - amount) * 8 }, { scale: 0.95 + 0.05 * amount }],
    };
  });

  const touch = useAnimatedProps<ViewProps>(() => ({
    pointerEvents: away.get() > 0.5 ? "box-none" : "none",
  }));

  return (
    <Animated.View style={[styles.dock, style]} animatedProps={touch}>
      <Glass interactive style={styles.shape}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("thread.scrollToLatest")}
          onPress={() => void list.current?.scrollToEnd({ animated: true })}
          style={styles.button}
        >
          <Icon name="chevron.down" size={17} />
        </Pressable>
      </Glass>
    </Animated.View>
  );
}
