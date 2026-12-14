import { StyleSheet, TextInput, View } from "react-native";
import Animated, {
  FadeIn,
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
} from "react-native-reanimated";

import { useTranslation } from "../../i18n/setup.ts";
import { motion } from "../../ui/motion/tokens.ts";
import { useReduced } from "../../ui/motion/use-reduced.ts";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";
import type { IThread } from "../thread/model.ts";
import { useCountdown } from "./use-countdown.ts";

interface ICountdown {
  thread: IThread;
}

const Clock = Animated.createAnimatedComponent(TextInput);
const enter = FadeIn.duration(motion.SMALL).easing(motion.EASE_OUT);
const second = 1000;

const styles = StyleSheet.create({
  clock: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
    padding: 0,
    textAlign: "right",
    minWidth: 52,
  },
  track: { height: 4, overflow: "hidden", borderRadius: 2, backgroundColor: colors.line },
  fill: {
    ...StyleSheet.absoluteFill,
    borderRadius: 2,
    backgroundColor: colors.blue,
    transformOrigin: "left",
  },
});

export function Countdown(props: ICountdown) {
  const { thread } = props;
  const { t } = useTranslation();
  const reduced = useReduced();
  const { remaining, duration, expired, decline } = useCountdown(thread);

  const seconds = useDerivedValue(() => Math.ceil(remaining.get() / second));

  const clock = useAnimatedProps(() => {
    const count = seconds.get();
    const text = Math.floor(count / 60) + ":" + String(count % 60).padStart(2, "0");

    return { text, defaultValue: text };
  });

  const fill = useAnimatedStyle(() => ({
    transform: [{ scaleX: Math.min(1, remaining.get() / duration) }],
  }));

  if (expired)
    return (
      <Animated.View entering={enter} accessibilityLiveRegion="polite">
        <Text kind="caption">
          {t(decline ? "approvals.timeoutReached" : "approvals.youDidntAnswerSoItsStillPending")}
        </Text>
      </Animated.View>
    );

  return (
    <View style={{ gap: 8 }}>
      <View style={layout.row}>
        <Text kind="caption" style={layout.grow}>
          {t(decline ? "approvals.declineIn" : "approvals.timeLeft")}
        </Text>
        <Clock
          editable={false}
          pointerEvents="none"
          accessibilityLabel={t("approvals.timeLeft")}
          animatedProps={clock}
          style={styles.clock}
        />
      </View>
      {!reduced && (
        <View style={styles.track}>
          <Animated.View style={[styles.fill, fill]} />
        </View>
      )}
    </View>
  );
}
