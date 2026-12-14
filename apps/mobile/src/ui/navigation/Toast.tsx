import { memo, useCallback, useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Platform, Pressable, StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  FadeIn,
  FadeInUp,
  FadeOut,
  FadeOutUp,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { useTranslation } from "../../i18n/setup.ts";
import { schedule } from "../../platform/clock.ts";
import { useSession } from "../../state/session.ts";
import { Glass } from "../glass/Glass.tsx";
import { haptics } from "../motion/haptics.ts";
import { motion } from "../motion/tokens.ts";
import { useReduced } from "../motion/use-reduced.ts";
import { Icon } from "../primitives/Icon.tsx";
import { Text } from "../primitives/Text.tsx";
import { colors, layout, radius, space } from "../theme/tokens.ts";

interface INotice {
  id: number;
  message: string;
}

interface IBanner {
  notice: INotice;
  dismiss: (id: number) => void;
  reduced: boolean;
}

const toastDuration = 3600;
const maxVisible = 3;
const threshold = 32;
const projection = 0.12;

const enter = FadeInUp.springify(motion.ENTER)
  .dampingRatio(motion.SPRING_SETTLE.dampingRatio)
  .withInitialValues({ opacity: 0, translateY: -12 });

const exit = FadeOutUp.springify(motion.EXIT)
  .dampingRatio(motion.SPRING_SETTLE.dampingRatio)
  .withTargetValues({ opacity: 0, translateY: -12 });

const fadeIn = FadeIn.duration(motion.ENTER).easing(motion.EASE_OUT);
const fadeOut = FadeOut.duration(motion.EXIT).easing(motion.EASE_OUT);
const move = LinearTransition.duration(motion.SMALL).easing(motion.EASE_OUT);

const styles = StyleSheet.create({
  stack: {
    position: "absolute",
    left: space.lg,
    right: space.lg,
    gap: space.sm,
    alignItems: "center",
  },
  notice: { maxWidth: "100%", width: "100%", alignItems: "center" },
  surface: { maxWidth: "100%", borderRadius: radius.card },
  content: { ...layout.row, minHeight: 48, paddingHorizontal: space.lg, paddingVertical: space.md },
  label: { flexShrink: 1 },
});

const Banner = memo(function Banner(props: IBanner) {
  const { notice, dismiss, reduced } = props;
  const { id, message } = notice;
  const { t } = useTranslation();
  const offset = useSharedValue(0);
  const start = useSharedValue(0);

  useEffect(() => schedule(() => dismiss(id), toastDuration), [dismiss, id]);

  const pan = usePanGesture({
    activeOffsetY: [-6, 6],
    failOffsetX: [-16, 16],
    onActivate: (event) => {
      "worklet";

      cancelAnimation(offset);
      start.set(offset.get() - event.translationY);
    },
    onUpdate: (event) => {
      "worklet";

      const y = start.get() + event.translationY;

      offset.set(y < 0 ? y : Math.min(12, y * 0.15));
    },
    onDeactivate: (event) => {
      "worklet";

      const projected = offset.get() + event.velocityY * projection;
      const close = !event.canceled && projected < -threshold;

      offset.set(
        withSpring(close ? -80 : 0, {
          ...motion.SPRING_SNAP,
          velocity: event.velocityY,
        }),
      );

      if (close) scheduleOnRN(dismiss, id);
    },
  });

  const drag = useAnimatedStyle(() => ({
    opacity: Math.max(0, 1 + Math.min(0, offset.get()) / 80),
    transform: [{ translateY: reduced ? 0 : offset.get() }],
  }));

  return (
    <Animated.View
      pointerEvents="box-none"
      entering={reduced ? fadeIn : enter}
      exiting={reduced ? fadeOut : exit}
      {...(reduced ? {} : { layout: move })}
      style={styles.notice}
    >
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.surface, drag]}>
          <Glass interactive style={styles.surface}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={message}
              accessibilityHint={t("common.dismiss")}
              accessibilityLiveRegion="polite"
              onPress={() => dismiss(id)}
              onAccessibilityEscape={() => dismiss(id)}
              style={styles.content}
            >
              <Text numberOfLines={3} style={styles.label}>
                {message}
              </Text>
              <Icon name="xmark" size={14} color={colors.sub} />
            </Pressable>
          </Glass>
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
});

export function Toast() {
  const reduced = useReduced();
  const { top } = useSafeAreaInsets();
  const [notices, setNotices] = useState<INotice[]>([]);
  const sequence = useRef(0);

  const dismiss = useCallback((id: number) => {
    setNotices((items) => items.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    function receive() {
      const { toast: message, notify } = useSession.getState();

      if (!message) return;

      // Consume synchronously so back-to-back notifications survive React batching.
      notify("");

      const notice = { id: ++sequence.current, message };

      setNotices((items) => [notice, ...items].slice(0, maxVisible));
      haptics.sheetCommit();

      if (Platform.OS === "ios") AccessibilityInfo.announceForAccessibility(message);
    }

    receive();

    return useSession.subscribe((state, previous) => {
      if (state.toast && state.toast !== previous.toast) receive();
    });
  }, []);

  return (
    <View pointerEvents="box-none" style={[styles.stack, { top: top + space.sm }]}>
      {notices.map((notice) => (
        <Banner key={notice.id} notice={notice} reduced={reduced} dismiss={dismiss} />
      ))}
    </View>
  );
}
