import { Pressable, StyleSheet } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";

import { useTranslation } from "../../../i18n/setup.ts";
import { Glass } from "../../../ui/glass/Glass.tsx";
import { Icon } from "../../../ui/primitives/Icon.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";

interface IMicButton {
  muted: boolean;
  listening: boolean;
  level: SharedValue<number>;
  mute: () => void;
}

export function MicButton(props: IMicButton) {
  const { muted, listening, level, mute } = props;
  const { t } = useTranslation();
  const micRing = useAnimatedStyle(() => ({ opacity: 0.7 * level.get() }));

  return (
    <Glass interactive tint={muted ? colors.fog : undefined}>
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { borderRadius: 24, borderWidth: 2, borderColor: colors.blue },
          micRing,
        ]}
      />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t(muted ? "voice.unmute" : "voice.mute")}
        accessibilityState={{ selected: muted, disabled: !listening }}
        disabled={!listening}
        onPress={mute}
        style={({ pressed }) => [layout.circle, { opacity: listening && !pressed ? 1 : 0.45 }]}
      >
        <Icon name={muted ? "mic.slash" : "mic"} />
      </Pressable>
    </Glass>
  );
}
