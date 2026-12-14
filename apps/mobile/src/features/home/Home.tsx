import { Redirect } from "expo-router";
import { type ComponentRef, useRef } from "react";
import { StyleSheet, View, type ViewProps } from "react-native";
import {
  KeyboardStickyView,
  useReanimatedKeyboardAnimation,
} from "react-native-keyboard-controller";
import Animated, {
  LinearTransition,
  useAnimatedProps,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTranslation } from "../../i18n/setup.ts";
import { greeting } from "../../platform/clock.ts";
import { user as sample } from "../../state/demo/data.ts";
import { useSettings } from "../../state/preferences.ts";
import { Orb } from "../../ui/art/Orb.tsx";
import { motion } from "../../ui/motion/tokens.ts";
import { useReduced } from "../../ui/motion/use-reduced.ts";
import { Header } from "../../ui/navigation/Header.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { layout } from "../../ui/theme/tokens.ts";
import { steps } from "../onboarding/steps.ts";
import { Composer } from "../thread/Composer.tsx";
import { useVoiceOrigin } from "../voice/use-origin.ts";
import { Activity } from "./Activity.tsx";
import { GlassesPill } from "./GlassesPill.tsx";

const size = 146;
const compact = 104;
const reflow = LinearTransition.duration(motion.SMALL).easing(motion.EASE_OUT);

const styles = StyleSheet.create({
  space: { flexGrow: 1, justifyContent: "center" },
  orb: { alignSelf: "center", width: size, height: size },
  content: { flexGrow: 1, paddingTop: 24, paddingBottom: 16, gap: 18 },
  greeting: { fontSize: 27, fontWeight: "500", lineHeight: 35, letterSpacing: -0.9 },
  sections: { gap: 24 },
});

export function Home() {
  const { t } = useTranslation();
  const setup = useSettings((state) => state.step < steps.length);
  const user = useSettings((state) => (state.demo ? sample : state.settings.assistant.userName));
  const { top, bottom, left, right } = useSafeAreaInsets();
  const inset = Math.max(bottom, 12);
  const { progress } = useReanimatedKeyboardAnimation();
  const reduced = useReduced();
  const transition = reduced ? {} : { layout: reflow };
  const scroll = useSharedValue(0);
  const space = useSharedValue(size);

  const orbRef = useRef<ComponentRef<typeof View>>(null);

  useVoiceOrigin(orbRef);

  const onScroll = useAnimatedScrollHandler((event) => {
    scroll.set(event.contentOffset.y);
  });

  const orb = useAnimatedStyle(() => {
    const amount = reduced ? 0 : progress.get();

    return {
      transform: [
        { translateY: (scroll.get() - (space.get() - size) / 2 - 10) * amount },
        { scale: 1 - (1 - compact / size) * amount },
      ],
    };
  });

  const sections = useAnimatedStyle(() => {
    const amount = progress.get();

    return {
      opacity: Math.max(0, 1 - amount * 1.5),
      transform: [{ translateY: reduced ? 0 : -32 * amount }],
    };
  });

  const visibility = useAnimatedProps<ViewProps>(() => {
    const hidden = progress.get() > 0.5;

    return {
      pointerEvents: hidden ? "none" : "auto",
      accessibilityElementsHidden: hidden,
      importantForAccessibility: hidden ? "no-hide-descendants" : "auto",
    };
  });

  if (setup) return <Redirect href="/setup" />;

  return (
    <View style={[layout.page, { paddingTop: top, paddingLeft: left, paddingRight: right }]}>
      <Header menu end={<GlassesPill />} />

      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[layout.pad, styles.content]}
      >
        <Animated.View
          {...transition}
          style={styles.space}
          onLayout={(event) => space.set(event.nativeEvent.layout.height)}
        >
          <Animated.View style={[styles.orb, orb]} pointerEvents="none">
            <View ref={orbRef} collapsable={false} style={styles.orb}>
              <Orb size={size} />
            </View>
          </Animated.View>
        </Animated.View>

        <Animated.View
          {...transition}
          style={[styles.sections, sections]}
          animatedProps={visibility}
        >
          <Text center kind="title" style={styles.greeting} accessibilityRole="header">
            {user ? t("common.greeting", { salutation: greeting(), user }) : greeting()}
          </Text>

          <Activity />
        </Animated.View>
      </Animated.ScrollView>

      <KeyboardStickyView offset={{ opened: inset }} style={{ paddingBottom: inset }}>
        <Composer />
      </KeyboardStickyView>
    </View>
  );
}
