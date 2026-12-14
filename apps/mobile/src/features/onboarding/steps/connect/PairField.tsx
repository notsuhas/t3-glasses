import { StyleSheet, TextInput, View } from "react-native";
import Animated, { FadeIn, FadeOut, LayoutAnimationConfig } from "react-native-reanimated";

import { useTranslation } from "../../../../i18n/setup.ts";
import { motion } from "../../../../ui/motion/tokens.ts";
import { Text } from "../../../../ui/primitives/Text.tsx";
import { colors, radius } from "../../../../ui/theme/tokens.ts";

interface IPairField {
  value: string;
  error: string | undefined;
  editable: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

const styles = StyleSheet.create({
  field: {
    height: 52,
    borderRadius: radius.card,
    borderCurve: "continuous",
    paddingHorizontal: 18,
    backgroundColor: colors.panel,
    borderWidth: 1,
    color: colors.ink,
    fontSize: 16,
  },
  hint: { height: 34, justifyContent: "center", paddingHorizontal: 18 },
  line: { ...StyleSheet.absoluteFill, justifyContent: "center", paddingHorizontal: 18 },
});

export function PairField(props: IPairField) {
  const { value, error, editable, onChange, onSubmit } = props;
  const { t } = useTranslation();

  return (
    <View>
      <TextInput
        accessibilityLabel={t("onboarding.pairingLink")}
        placeholder={t("onboarding.pairingLink")}
        placeholderTextColor={colors.sub}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
        returnKeyType="go"
        textContentType="URL"
        editable={editable}
        value={value}
        onChangeText={onChange}
        onSubmitEditing={onSubmit}
        style={[styles.field, { borderColor: error ? colors.red : colors.clear }]}
      />

      <View style={styles.hint}>
        <LayoutAnimationConfig skipEntering>
          <Animated.View
            key={error ?? "hint"}
            entering={FadeIn.duration(motion.SMALL)}
            exiting={FadeOut.duration(motion.EXIT)}
            style={styles.line}
          >
            <Text
              kind="caption"
              color={error ? colors.red : colors.sub}
              accessibilityLiveRegion="polite"
              numberOfLines={1}
            >
              {error ?? t("onboarding.pairingHint")}
            </Text>
          </Animated.View>
        </LayoutAnimationConfig>
      </View>
    </View>
  );
}
