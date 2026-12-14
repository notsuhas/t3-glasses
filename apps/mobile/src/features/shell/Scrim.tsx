import { Pressable, StyleSheet } from "react-native";
import Animated, { useAnimatedProps, useAnimatedStyle } from "react-native-reanimated";

import { useTranslation } from "../../i18n/setup.ts";
import { colors } from "../../ui/theme/tokens.ts";
import { closeSidebar, progress } from "./controller.ts";
import { shell } from "./styles.ts";

const activeFrom = 0.05;

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFill, backgroundColor: colors.dim },
  press: { flex: 1 },
});

function close() {
  closeSidebar();
}

export function Scrim() {
  const { t } = useTranslation();

  const shown = useAnimatedStyle(() => ({ opacity: Math.min(Math.max(progress.get(), 0), 1) }));

  const touchable = useAnimatedProps(() => {
    const active = progress.get() > activeFrom;

    return {
      pointerEvents: active ? ("auto" as const) : ("none" as const),
      accessibilityElementsHidden: !active,
    };
  });

  return (
    <>
      <Animated.View style={[styles.fill, shown]} animatedProps={touchable}>
        <Pressable
          style={styles.press}
          accessibilityRole="button"
          accessibilityLabel={t("drawer.close")}
          onPress={close}
        />
      </Animated.View>

      <Animated.View pointerEvents="none" style={[shell.edge, shown]} />
    </>
  );
}
