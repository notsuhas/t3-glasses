import { router } from "expo-router";
import { memo, type ComponentRef, useRef, useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { useTranslation } from "../../i18n/setup.ts";
import { Press } from "../../ui/motion/Press.tsx";
import { motion } from "../../ui/motion/tokens.ts";
import { useReduced } from "../../ui/motion/use-reduced.ts";
import { Header } from "../../ui/navigation/Header.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";

interface IField {
  query: string;
  project: string;
  period: string;
  onChange: (text: string) => void;
}

const styles = StyleSheet.create({
  field: {
    marginTop: 12,
    marginHorizontal: 20,
    paddingLeft: 16,
    paddingRight: 4,
    gap: 0,
    minHeight: 52,
    borderRadius: 26,
  },
  outline: {
    ...StyleSheet.absoluteFill,
    borderColor: colors.blue,
    borderWidth: 1.5,
    borderRadius: 26,
  },
  input: { marginLeft: 10, fontSize: 17 },
  cancel: { minHeight: 48, paddingHorizontal: 4 },
});

const enter = FadeIn.duration(motion.PRESS).easing(motion.EASE_OUT);
const exit = FadeOut.duration(motion.PRESS).easing(motion.EASE_OUT);
const timing = { duration: motion.SMALL, easing: motion.EASE_OUT };

export const Field = memo(function Field(props: IField) {
  const { query, project, period, onChange } = props;
  const { t } = useTranslation();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const reduced = useReduced();
  const [focused, setFocused] = useState(false);
  const progress = useSharedValue(0);

  function focus(active: boolean) {
    setFocused(active);
    progress.set(withTiming(active ? 1 : 0, timing));
  }

  const outline = useAnimatedStyle(() => ({ opacity: progress.get() }));

  const cancel = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ translateX: reduced ? 0 : 8 * (1 - progress.get()) }],
  }));

  function reset() {
    input.current?.blur();
    onChange("");
  }

  function clear() {
    onChange("");
    input.current?.focus();
  }

  function choose() {
    input.current?.blur();
    router.push({ pathname: "/choose", params: { q: query.trim(), project, period } });
  }

  return (
    <>
      <Header
        title={t("common.search")}
        end={
          <Animated.View
            style={cancel}
            pointerEvents={focused ? "auto" : "none"}
            accessibilityElementsHidden={!focused}
            importantForAccessibility={focused ? "auto" : "no-hide-descendants"}
          >
            <Press disabled={!focused} onPress={reset} style={[styles.cancel, layout.center]}>
              <Text color={colors.blue}>{t("common.cancel")}</Text>
            </Press>
          </Animated.View>
        }
      />

      <View style={[layout.row, layout.field, styles.field]}>
        <Animated.View pointerEvents="none" style={[styles.outline, outline]} />

        <Icon name="magnifyingglass" color={colors.sub} size={20} />

        <TextInput
          ref={input}
          autoCorrect={false}
          autoCapitalize="none"
          accessibilityLabel={t("search.searchThreads")}
          style={[layout.input, layout.grow, styles.input]}
          placeholder={t("search.searchThreads")}
          placeholderTextColor={colors.sub}
          selectionColor={colors.blue}
          value={query}
          onChangeText={onChange}
          onFocus={() => focus(true)}
          onBlur={() => focus(false)}
          returnKeyType="search"
        />

        <Press
          accessible={!!query}
          accessibilityLabel={t("search.clear")}
          onPress={clear}
          style={layout.circle}
        >
          {!!query && (
            <Animated.View entering={enter} exiting={exit}>
              <Icon name="xmark" size={16} color={colors.sub} />
            </Animated.View>
          )}
        </Press>

        <Press accessibilityLabel={t("search.choose")} onPress={choose} style={layout.circle}>
          <Icon name="waveform" size={22} />
        </Press>
      </View>
    </>
  );
});
