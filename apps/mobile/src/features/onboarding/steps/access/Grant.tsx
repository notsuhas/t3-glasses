import { ActivityIndicator, Linking, StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeOut, LayoutAnimationConfig } from "react-native-reanimated";

import { useTranslation } from "../../../../i18n/setup.ts";
import { Press } from "../../../../ui/motion/Press.tsx";
import { motion } from "../../../../ui/motion/tokens.ts";
import { Icon } from "../../../../ui/primitives/Icon.tsx";
import { Text } from "../../../../ui/primitives/Text.tsx";
import { colors, layout, radius } from "../../../../ui/theme/tokens.ts";
import type { TGrant } from "../../flow/model.ts";

interface IGrant {
  grant: TGrant;
  label: string;
  onAsk: () => void;
}

const styles = StyleSheet.create({
  slot: { width: 92, height: 34 },
  face: { ...StyleSheet.absoluteFill, alignItems: "flex-end", justifyContent: "center" },
  pill: { height: 32, paddingHorizontal: 14, borderRadius: radius.pill, justifyContent: "center" },
});

function openSettings() {
  void Linking.openSettings();
}

// Fixed-size trailing slot: Allow → spinner → check, cross-faded in place so the row never reflows.
export function Grant(props: IGrant) {
  const { grant, label, onAsk } = props;
  const { t } = useTranslation();

  return (
    <View style={styles.slot}>
      <LayoutAnimationConfig skipEntering>
        <Animated.View
          key={grant}
          entering={FadeIn.duration(motion.SMALL)}
          exiting={FadeOut.duration(motion.EXIT)}
          style={styles.face}
        >
          {grant === "asking" && <ActivityIndicator color={colors.sub} />}

          {grant === "granted" && <Icon name="checkmark.circle.fill" size={24} color={colors.ok} />}

          {(grant === "unknown" || grant === "denied") && (
            <Press
              accessibilityLabel={`${t(grant === "unknown" ? "onboarding.allow" : "onboarding.openSettings")}, ${label}`}
              onPress={grant === "unknown" ? onAsk : openSettings}
              hitSlop={8}
            >
              <View
                style={[
                  layout.center,
                  styles.pill,
                  { backgroundColor: grant === "unknown" ? colors.ice : colors.rose },
                ]}
              >
                <Text kind="caption" bold color={grant === "unknown" ? colors.blue : colors.red}>
                  {t(grant === "unknown" ? "onboarding.allow" : "onboarding.openSettings")}
                </Text>
              </View>
            </Press>
          )}
        </Animated.View>
      </LayoutAnimationConfig>
    </View>
  );
}
