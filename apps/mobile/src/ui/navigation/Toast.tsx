import { useEffect } from "react";
import { Pressable } from "react-native";
import Animated, { FadeIn, FadeInUp, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { schedule } from "../../platform/clock.ts";
import { useSession } from "../../state/session.ts";
import { Glass } from "../glass/Glass.tsx";
import { motion } from "../motion/tokens.ts";
import { useReduced } from "../motion/use-reduced.ts";
import { Text } from "../primitives/Text.tsx";

const toastDuration = 3000;

export function Toast() {
  const reduced = useReduced();

  const { toast, notify } = useSession();
  const { top } = useSafeAreaInsets();

  useEffect(() => {
    if (!toast) return;

    return schedule(() => notify(""), toastDuration);
  }, [toast, notify]);

  if (!toast) return null;

  return (
    <Animated.View
      entering={
        reduced
          ? FadeIn.duration(motion.ENTER)
          : FadeInUp.duration(motion.ENTER)
              .easing(motion.EASE_OUT)
              .withInitialValues({ opacity: 0, translateY: -12 })
      }
      exiting={FadeOut.duration(motion.EXIT).easing(motion.EASE_OUT)}
      style={{ position: "absolute", top: top + 8, alignSelf: "center", maxWidth: "90%" }}
    >
      <Pressable onPress={() => notify("")}>
        <Glass interactive style={{ padding: 15 }}>
          <Text center accessibilityLiveRegion="polite">
            {toast}
          </Text>
        </Glass>
      </Pressable>
    </Animated.View>
  );
}
