import { View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import type { TTranslate } from "../../i18n/keys.ts";
import { useTranslation } from "../../i18n/setup.ts";
import { Choice } from "../../ui/controls/Choice.tsx";
import { motion } from "../../ui/motion/tokens.ts";
import { Text } from "../../ui/primitives/Text.tsx";
import { layout } from "../../ui/theme/tokens.ts";

interface IEffortChoice {
  effort: string;
  onChange: (effort: string) => void;
}

const efforts = ["low", "medium", "high"];
const enter = FadeIn.duration(motion.SMALL).easing(motion.EASE_OUT);
const exit = FadeOut.duration(motion.EXIT).easing(motion.EASE_OUT);

const hints: Partial<Record<string, Parameters<TTranslate>[0]>> = {
  low: "picker.getAFirstPassSooner",
  high: "picker.spendMoreTimeOnHardProblems",
};

export function EffortChoice(props: IEffortChoice) {
  const { effort, onChange } = props;
  const { t } = useTranslation();

  return (
    <View style={layout.stack}>
      <Text kind="section">{t("picker.effort")}</Text>
      <Choice label={t("picker.effort")} value={effort} options={efforts} onChange={onChange} />
      <Animated.View key={effort} entering={enter} exiting={exit}>
        <Text kind="caption">{t(hints[effort] ?? "picker.checkTheMainEdgeCases")}</Text>
      </Animated.View>
    </View>
  );
}
