import { StyleSheet, View } from "react-native";
import Animated, { FadeOut } from "react-native-reanimated";

import { useTranslation } from "../../../i18n/setup.ts";
import { fadeIn } from "../../../ui/motion/presets.ts";
import { Press } from "../../../ui/motion/Press.tsx";
import { motion } from "../../../ui/motion/tokens.ts";
import { useReflow } from "../../../ui/motion/use-reflow.ts";
import { Icon } from "../../../ui/primitives/Icon.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";
import type { useResults } from "../use-results.ts";

type TChoice = ReturnType<typeof useResults>["items"][number];

interface IChoices {
  query: string;
  choices: TChoice[];
  select: (id: string) => void;
}

const exit = FadeOut.duration(motion.EXIT).easing(motion.EASE_OUT);

const styles = StyleSheet.create({
  choice: { borderRadius: 20, padding: 16, backgroundColor: colors.panel },
  number: { minWidth: 36, minHeight: 36, borderRadius: 18, backgroundColor: colors.ice },
});

function headingKey(query: string, count: number) {
  if (!query) return "search.recent";

  return count === 1 ? "search.one" : "search.which";
}

export function Choices(props: IChoices) {
  const { query, choices, select } = props;
  const { t } = useTranslation();
  const transition = useReflow();

  return (
    <>
      <Text kind="transcript" accessibilityRole="header">
        {t(headingKey(query, choices.length))}
      </Text>

      <View style={layout.stack}>
        {choices.map((item, index) => (
          <Animated.View key={item.id} entering={fadeIn} exiting={exit} {...transition}>
            <Press style={[layout.row, styles.choice]} onPress={() => select(item.id)}>
              <View style={[layout.center, styles.number]}>
                <Text bold color={colors.blue}>
                  {index + 1}
                </Text>
              </View>

              <View style={layout.grow}>
                <Text bold numberOfLines={2}>
                  {item.title}
                </Text>

                <Text kind="caption" numberOfLines={1}>
                  {item.project} · {item.time}
                </Text>
              </View>

              <Icon name="chevron.right" color={colors.sub} size={16} />
            </Press>
          </Animated.View>
        ))}
      </View>
    </>
  );
}
