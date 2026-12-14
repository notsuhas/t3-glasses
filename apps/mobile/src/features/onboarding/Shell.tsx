import { StyleSheet, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated, { LayoutAnimationConfig } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useReduced } from "../../ui/motion/use-reduced.ts";
import { colors, layout } from "../../ui/theme/tokens.ts";
import { Footer } from "./chrome/Footer.tsx";
import { TopBar } from "./chrome/TopBar.tsx";
import { screens } from "./flow/screens.ts";
import { useFlow, useFlowApi } from "./flow/store.ts";
import { enterStep, exitStep } from "./flow/transition.ts";
import { useSwipeBack } from "./flow/use-swipe-back.ts";

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  stage: { flex: 1, overflow: "hidden" },
});

// Header and footer stay mounted; only the stage between them changes per step.
export function Shell() {
  const { axis, retreat } = useFlowApi();
  const index = useFlow((state) => state.index);
  const repeat = useFlow((state) => state.repeat);
  const reduced = useReduced();
  const { top } = useSafeAreaInsets();
  const swipe = useSwipeBack(retreat, repeat || index > 0);
  const Screen = screens[index] ?? screens[0];

  return (
    <View style={[styles.page, { paddingTop: top }]}>
      <TopBar />

      <GestureDetector gesture={swipe.gesture}>
        <Animated.View style={[styles.stage, swipe.style]}>
          <LayoutAnimationConfig skipEntering>
            <Animated.View
              key={index}
              entering={enterStep(axis, reduced)}
              exiting={exitStep(axis, swipe.drag, reduced)}
              style={layout.grow}
            >
              {Screen && <Screen />}
            </Animated.View>
          </LayoutAnimationConfig>
        </Animated.View>
      </GestureDetector>

      <Footer />
    </View>
  );
}
