import { memo } from "react";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";

import { useTranslation } from "../../../i18n/setup.ts";
import { motion } from "../../../ui/motion/tokens.ts";
import { IconButton } from "../../../ui/primitives/IconButton.tsx";
import { layout, space } from "../../../ui/theme/tokens.ts";
import { deriveProgress } from "../flow/model.ts";
import { useFlow, useFlowApi } from "../flow/store.ts";
import { steps } from "../steps.ts";
import { Progress } from "./Progress.tsx";

const styles = StyleSheet.create({
  bar: { height: 56, paddingHorizontal: space.lg, gap: space.lg },
  slot: { width: 48, height: 48, transitionProperty: "opacity", transitionDuration: motion.SMALL },
});

function TopBarView() {
  const { t } = useTranslation();
  const { retreat } = useFlowApi();
  const index = useFlow((state) => state.index);
  const repeat = useFlow((state) => state.repeat);
  const canBack = repeat || index > 0;

  return (
    <View style={[layout.row, layout.center, styles.bar]}>
      <Animated.View
        pointerEvents={canBack ? "auto" : "none"}
        accessibilityElementsHidden={!canBack}
        style={[styles.slot, { opacity: canBack ? 1 : 0 }]}
      >
        <IconButton name="chevron.left" label={t("common.back")} onPress={retreat} />
      </Animated.View>

      <View style={[layout.grow, layout.center]}>
        <Progress
          value={deriveProgress(index, steps.length)}
          visible={!repeat && index > 0}
          label={t("onboarding.stepPositionOfTotal", { position: index + 1, total: steps.length })}
        />
      </View>

      <View style={styles.slot} />
    </View>
  );
}

export const TopBar = memo(TopBarView);
