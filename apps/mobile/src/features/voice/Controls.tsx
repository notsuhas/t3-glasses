import { Platform, Pressable, StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";

import { useTranslation } from "../../i18n/setup.ts";
import { useDevice } from "../../state/native/device.ts";
import { useSettings } from "../../state/preferences.ts";
import { Glass } from "../../ui/glass/Glass.tsx";
import { Group } from "../../ui/glass/Group.tsx";
import { Button } from "../../ui/primitives/Button.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";
import { Stop } from "./Stop.tsx";
import type { TStage } from "./turn/stage.ts";

interface IControls {
  stage: TStage;
  muted: boolean;
  level: SharedValue<number>;
  looking: boolean;
  listen: () => void;
  stop: () => void;
  mute: () => void;
  look: () => void;
}

export function Controls(props: IControls) {
  const { stage, muted, level, looking, listen, stop, mute, look } = props;
  const { t } = useTranslation();
  const source = useDevice((state) => state.source);
  const demo = useSettings((state) => state.demo);
  const deviceId = useSettings((state) => state.settings.glasses.deviceId);

  const canLook = useDevice((state) =>
    state.devices.some(
      (item) => item.linkState === "connected" && (!deviceId || item.deviceId === deviceId),
    ),
  );

  const micRing = useAnimatedStyle(() => ({ opacity: 0.7 * level.get() }));

  if (stage === "dispatched" || stage === "stopped") {
    return (
      <View style={[layout.pad, { gap: 12 }]}>
        {stage === "dispatched" && (
          <Text center kind="caption">
            {t("voice.illLetYouKnowWhenItsDone")}
          </Text>
        )}

        <Button
          label={t(stage === "stopped" ? "voice.listenAgain" : "voice.askSomethingElse")}
          onPress={listen}
        />
      </View>
    );
  }

  const input = demo
    ? t("voice.demoSession")
    : source === "glasses"
      ? t("voice.usingYourGlassesMic")
      : source === "phone"
        ? t("voice.usingYourPhoneMic", { context: Platform.OS })
        : null;

  const listening = stage === "listening";
  const lookUnavailable = !(demo || canLook);
  const hint = muted ? t("voice.micMuted") : listening ? input : null;

  return (
    <View style={[layout.pad, { gap: 14 }]}>
      {hint && (
        <Text center kind="caption">
          {hint}
        </Text>
      )}

      <Group style={[layout.row, layout.center, { gap: 14 }]}>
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

        <Stop onPress={stop} />

        <Glass interactive>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t(lookUnavailable ? "voice.lookUnavailable" : "voice.takeLook")}
            accessibilityState={{ busy: looking, disabled: lookUnavailable || looking }}
            disabled={lookUnavailable || looking}
            onPress={look}
            style={({ pressed }) => [
              layout.circle,
              { opacity: lookUnavailable || looking || pressed ? 0.45 : 1 },
            ]}
          >
            <Icon name="camera" />
          </Pressable>
        </Glass>
      </Group>
    </View>
  );
}
