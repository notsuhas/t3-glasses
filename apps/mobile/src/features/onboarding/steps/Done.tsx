import { useWindowDimensions } from "react-native";
import Animated, { FadeIn, Keyframe } from "react-native-reanimated";

import { useTranslation } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { Orb } from "../../../ui/art/Orb.tsx";
import { motion } from "../../../ui/motion/tokens.ts";
import { useReduced } from "../../../ui/motion/use-reduced.ts";
import { Float } from "../art/Float.tsx";
import { largeHero } from "../chrome/metrics.ts";
import { useFlowApi } from "../flow/store.ts";
import { useActions } from "../flow/use-actions.ts";
import { Frame } from "./Frame.tsx";

const bloom = new Keyframe({
  0: { opacity: 0, transform: [{ scale: 0.95 }] },
  100: { opacity: 1, transform: [{ scale: 1 }], easing: motion.EASE_OUT },
}).duration(motion.SPRING_SETTLE.duration);

export function Done() {
  const { t } = useTranslation();
  const { advance } = useFlowApi();
  const { height } = useWindowDimensions();
  const reduced = useReduced();
  const wakePhrase = useSettings((state) => state.settings.assistant.wakePhrase);

  useActions({ label: t("onboarding.start"), onPress: advance });

  return (
    <Frame
      large
      art={
        <Animated.View entering={reduced ? FadeIn.duration(motion.ENTER) : bloom}>
          <Float>
            <Orb size={Math.round(largeHero(height) * 0.82)} />
          </Float>
        </Animated.View>
      }
      title={t("onboarding.youreReady")}
      body={t("onboarding.readyBody", { wakePhrase })}
    />
  );
}
