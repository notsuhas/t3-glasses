import { useEffect, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { useReduced } from "../../../ui/motion/use-reduced.ts";
import { growTiming, useMeasured } from "./use-measured.ts";

interface IReveal {
  open: boolean;
  children: ReactNode;
}

const styles = StyleSheet.create({
  clip: { overflow: "hidden" },
  content: { position: "absolute", top: 0, left: 0, right: 0 },
});

// Opens a row above the field: height grows with the composer, the content fades and settles in.
export function Reveal(props: IReveal) {
  const { open, children } = props;
  const reduced = useReduced();
  const { size, onLayout } = useMeasured("height", 0);
  const progress = useSharedValue(open ? 1 : 0);

  useEffect(() => {
    progress.set(withTiming(open ? 1 : 0, growTiming));
  }, [open, progress]);

  const clip = useAnimatedStyle(() => ({ height: size.get() * progress.get() }));

  const content = useAnimatedStyle(() => {
    const amount = progress.get();

    if (reduced) return { opacity: amount };

    return { opacity: amount, transform: [{ scale: 0.95 + 0.05 * amount }] };
  });

  return (
    <Animated.View
      style={[styles.clip, clip]}
      pointerEvents={open ? "box-none" : "none"}
      accessibilityElementsHidden={!open}
      importantForAccessibility={open ? "auto" : "no-hide-descendants"}
    >
      <Animated.View style={[styles.content, content]}>
        <View onLayout={onLayout}>{children}</View>
      </Animated.View>
    </Animated.View>
  );
}
