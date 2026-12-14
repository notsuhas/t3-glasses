import { router } from "expo-router";
import { memo } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, { FadeIn, FadeOut, LayoutAnimationConfig } from "react-native-reanimated";

import { optionLabel, useTranslation } from "../../../i18n/setup.ts";
import { Glass } from "../../../ui/glass/Glass.tsx";
import { motion } from "../../../ui/motion/tokens.ts";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors } from "../../../ui/theme/tokens.ts";
import { resize } from "../motion.ts";

interface IMode {
  id: string | undefined;
  provider: string;
  model: string;
  effort: string;
}

const AnimatedGlass = Animated.createAnimatedComponent(Glass);

const appear = FadeIn.duration(motion.SMALL).easing(motion.EASE_OUT);
const leave = FadeOut.duration(motion.EXIT).easing(motion.EASE_OUT);

const styles = StyleSheet.create({
  pill: { flexShrink: 1, maxWidth: 212, borderRadius: 24 },
  press: { height: 48, justifyContent: "center", paddingHorizontal: 15 },
  label: { fontSize: 15, letterSpacing: -0.2 },
});

// The pill resizes and its label crossfades when the agent, model or effort changes.
export const Mode = memo(function Mode(props: IMode) {
  const { id, provider, model, effort } = props;
  const { t } = useTranslation();
  const agent = optionLabel(provider);
  const detail = effort ? ` · ${optionLabel(effort)}` : "";

  return (
    <AnimatedGlass interactive layout={resize} style={styles.pill}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("thread.allAgentsModels")}
        accessibilityValue={{ text: `${agent} · ${model}${detail}` }}
        onPress={() => router.push({ pathname: "/picker", params: { id: id ?? "" } })}
        style={styles.press}
      >
        <LayoutAnimationConfig skipEntering>
          <Animated.View key={model + detail} entering={appear} exiting={leave}>
            <Text numberOfLines={1} style={styles.label}>
              {model}
              <Text color={colors.sub} style={styles.label}>
                {detail}
              </Text>
            </Text>
          </Animated.View>
        </LayoutAnimationConfig>
      </Pressable>
    </AnimatedGlass>
  );
});
