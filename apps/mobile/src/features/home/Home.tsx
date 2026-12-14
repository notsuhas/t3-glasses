import { Redirect } from "expo-router";
import { type ComponentRef, useRef } from "react";
import { StyleSheet, View } from "react-native";
import { KeyboardStickyView } from "react-native-keyboard-controller";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTranslation } from "../../i18n/setup.ts";
import { greeting } from "../../platform/clock.ts";
import { user as sample } from "../../state/demo/data.ts";
import { useSettings } from "../../state/preferences.ts";
import { Orb } from "../../ui/art/Orb.tsx";
import { useReflow } from "../../ui/motion/use-reflow.ts";
import { Header } from "../../ui/navigation/Header.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { layout } from "../../ui/theme/tokens.ts";
import { steps } from "../onboarding/steps.ts";
import { Composer } from "../thread/Composer.tsx";
import { useVoiceOrigin } from "../voice/use-origin.ts";
import { Activity } from "./Activity.tsx";
import { GlassesPill } from "./GlassesPill.tsx";
import { useKeyboardFold } from "./use-keyboard-fold.ts";

const size = 146;
const compact = 104;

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
  const transition = useReflow();
  const { space, onScroll, orb, sections, visibility } = useKeyboardFold(size, compact);
  const orbRef = useRef<ComponentRef<typeof View>>(null);

  useVoiceOrigin(orbRef);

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

      <KeyboardStickyView offset={{ opened: inset }}>
        <Composer inset={inset} />
      </KeyboardStickyView>
    </View>
  );
}
