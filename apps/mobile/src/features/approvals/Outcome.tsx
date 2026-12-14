import { View } from "react-native";
import Animated, { FadeIn, FadeInDown, FadeOut } from "react-native-reanimated";

import { useTranslation } from "../../i18n/setup.ts";
import { motion } from "../../ui/motion/tokens.ts";
import { useReduced } from "../../ui/motion/use-reduced.ts";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";

interface IOutcome {
  response: "approved" | "denied" | "failed" | "sending";
}

const enter = FadeInDown.duration(motion.ENTER)
  .easing(motion.EASE_OUT)
  .withInitialValues({ opacity: 0, translateY: 8 });

const fade = FadeIn.duration(motion.SMALL).easing(motion.EASE_OUT);
const exit = FadeOut.duration(motion.EXIT).easing(motion.EASE_OUT);

export function Outcome(props: IOutcome) {
  const { response } = props;
  const { t } = useTranslation();
  const reduced = useReduced();
  const success = response === "approved";
  const sending = response === "sending";
  const color = sending ? colors.sub : success ? colors.ok : colors.red;

  return (
    <Animated.View
      key={response}
      entering={reduced ? fade : enter}
      exiting={exit}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={layout.row}
    >
      <View style={[layout.circle, { backgroundColor: colors.fog }]}>
        <Icon name={sending ? "ellipsis" : success ? "checkmark" : "xmark"} color={color} />
      </View>
      <Text kind="section" color={color} style={layout.grow}>
        {t(`approvals.${response}`)}
      </Text>
    </Animated.View>
  );
}
