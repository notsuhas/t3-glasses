import type { SFSymbol } from "expo-symbols";
import { memo } from "react";
import { StyleSheet } from "react-native";
import Animated, { LayoutAnimationConfig, withTiming } from "react-native-reanimated";

import { useTranslation } from "../../../i18n/setup.ts";
import { Press } from "../../../ui/motion/Press.tsx";
import { motion } from "../../../ui/motion/tokens.ts";
import { useReduced } from "../../../ui/motion/use-reduced.ts";
import { Icon } from "../../../ui/primitives/Icon.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";
import { easeOut, type TAnimatedStyle } from "../motion.ts";
import type { TSend } from "./send.ts";

interface ISend {
  state: TSend;
  onPress: () => void;
}

const SIZE = 44;

const fills: Record<TSend, string> = {
  idle: colors.fog,
  voice: colors.active,
  ready: colors.active,
  sending: colors.active,
  stop: colors.ink,
};

const glyphs: Record<Exclude<TSend, "sending">, { name: SFSymbol; color: string }> = {
  idle: { name: "arrow.up", color: colors.sub },
  voice: { name: "waveform", color: colors.ink },
  ready: { name: "arrow.up", color: colors.ink },
  stop: { name: "stop.fill", color: colors.paper },
};

const labels = {
  idle: "thread.send",
  voice: "thread.startVoice",
  ready: "thread.send",
  sending: "thread.sending",
  stop: "thread.cancelRun",
} as const;

const styles = StyleSheet.create({
  glyph: { ...StyleSheet.absoluteFill, ...layout.center },
});

const disc = {
  ...layout.center,
  width: SIZE,
  height: SIZE,
  borderRadius: SIZE / 2,
  transitionProperty: "backgroundColor",
  transitionDuration: motion.SMALL,
  transitionTimingFunction: easeOut,
} satisfies TAnimatedStyle;

const spinner = {
  width: 18,
  height: 18,
  borderRadius: 9,
  borderWidth: 2,
  borderColor: "rgba(255,255,255,0.3)",
  borderTopColor: colors.ink,
  animationName: { to: { transform: [{ rotate: "360deg" }] } },
  animationDuration: 800,
  animationIterationCount: "infinite",
  animationTimingFunction: "linear",
} satisfies TAnimatedStyle;

const timing = { duration: motion.SMALL, easing: motion.EASE_OUT };

function morph(from: number, to: number, scaled: boolean) {
  return () => {
    "worklet";

    const scale = scaled ? 0.6 : 1;

    return {
      initialValues: { opacity: from, transform: [{ scale: from ? 1 : scale }] },
      animations: {
        opacity: withTiming(to, timing),
        transform: [{ scale: withTiming(to ? 1 : scale, timing) }],
      },
    };
  };
}

const glyphIn = morph(0, 1, true);
const glyphOut = morph(1, 0, true);
const fadeIn = morph(0, 1, false);
const fadeOut = morph(1, 0, false);

// One button that morphs between idle, voice, send, sending and stop; the disc never moves.
export const Send = memo(function Send(props: ISend) {
  const { state, onPress } = props;
  const { t } = useTranslation();
  const reduced = useReduced();
  const glyph = state === "sending" ? undefined : glyphs[state];

  return (
    <Press
      onPress={onPress}
      disabled={state === "idle" || state === "sending"}
      accessibilityLabel={t(labels[state])}
      accessibilityState={{ busy: state === "sending", disabled: state === "idle" }}
    >
      <Animated.View style={[disc, { backgroundColor: fills[state] }]}>
        <LayoutAnimationConfig skipEntering>
          <Animated.View
            key={state}
            entering={reduced ? fadeIn : glyphIn}
            exiting={reduced ? fadeOut : glyphOut}
            style={styles.glyph}
          >
            {glyph ? (
              <Icon name={glyph.name} size={20} color={glyph.color} />
            ) : (
              <Animated.View style={spinner} />
            )}
          </Animated.View>
        </LayoutAnimationConfig>
      </Animated.View>
    </Press>
  );
});
