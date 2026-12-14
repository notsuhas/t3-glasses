import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { useSharedValue, withTiming } from "react-native-reanimated";

import { useTranslation } from "../../i18n/setup.ts";
import { motion } from "../motion/tokens.ts";
import { useReduced } from "../motion/use-reduced.ts";
import { Dot } from "./dots/Dot.tsx";
import { dot } from "./dots/geometry.ts";

interface IDots {
  count: number;
  active: number;
}

const styles = StyleSheet.create({
  track: { alignSelf: "center", height: dot.size },
});

const change = { duration: motion.SMALL, easing: motion.EASE_OUT };

export function Dots(props: IDots) {
  const { count, active } = props;
  const { t } = useTranslation();
  const reduced = useReduced();
  const page = useSharedValue(active);

  useEffect(() => {
    page.set(reduced ? active : withTiming(active, change));
  }, [active, page, reduced]);

  if (count < 1) return null;

  const width = (count - 1) * dot.stride + dot.active;

  return (
    <View
      style={[styles.track, { width }]}
      accessible
      accessibilityRole="progressbar"
      accessibilityValue={{ text: t("common.pageProgress", { page: active + 1, count }) }}
    >
      {Array.from({ length: count }, (_, index) => (
        <Dot key={index} index={index} page={page} />
      ))}
    </View>
  );
}
