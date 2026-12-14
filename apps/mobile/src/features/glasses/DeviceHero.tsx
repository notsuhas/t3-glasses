import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { useShallow } from "zustand/react/shallow";

import type { TTranslate } from "../../i18n/keys.ts";
import { useTranslation } from "../../i18n/setup.ts";
import { useDevice } from "../../state/native/device.ts";
import { useSettings } from "../../state/preferences.ts";
import { Shades } from "../../ui/art/Shades.tsx";
import { motion } from "../../ui/motion/tokens.ts";
import { useReduced } from "../../ui/motion/use-reduced.ts";
import { Button } from "../../ui/primitives/Button.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";
import { deriveStatus } from "./status.ts";

interface IDeviceHero {
  pair: () => void;
  settings: () => void;
}

const statusKey = {
  connected: "glasses.connected",
  connecting: "glasses.connecting",
  pairing: "glasses.pairing",
  disconnected: "glasses.disconnected",
  unpaired: "glasses.unpaired",
  unavailable: "glasses.statusUnavailable",
} satisfies Record<ReturnType<typeof deriveStatus>["status"], Parameters<TTranslate>[0]>;

const waitingCopy = {
  connecting: "glasses.connectingDetail",
  pairing: "glasses.pairingDetail",
  disconnected: "glasses.disconnectedDetail",
  unpaired: "glasses.pairingIntro",
  unavailable: "glasses.pairingIntro",
} satisfies Record<Exclude<keyof typeof statusKey, "connected">, Parameters<TTranslate>[0]>;

const fadeIn = FadeIn.duration(motion.SMALL);
const fadeOut = FadeOut.duration(motion.EXIT);
const settle = LinearTransition.duration(motion.SMALL).easing(motion.EASE_OUT);

export function DeviceHero(props: IDeviceHero) {
  const { pair, settings } = props;
  const { t } = useTranslation();
  const chosen = useSettings((state) => state.settings.glasses.deviceId);

  const { device, status } = useDevice(
    useShallow((state) => deriveStatus(state.devices, state.registration, chosen)),
  );

  const reduced = useReduced();
  const pulse = useSharedValue(1);
  const waiting = status === "connecting" || status === "pairing";
  const online = status === "connected";
  const disconnected = status === "disconnected";
  const battery = online ? device?.batteryLevel : null;
  const charging = device?.chargingState === "charging";
  const label = device?.name || t("common.glasses");
  const dot = useAnimatedStyle(() => ({ opacity: pulse.get() }));

  useEffect(() => {
    pulse.set(waiting && !reduced ? withRepeat(withTiming(0.35, { duration: 650 }), -1, true) : 1);

    return () => pulse.set(1);
  }, [pulse, reduced, waiting]);

  return (
    <View style={{ gap: 16 }}>
      <View style={{ alignItems: "center", gap: 8 }}>
        <Text kind="title" center>
          {label}
        </Text>

        <Animated.View
          key={status}
          entering={fadeIn}
          exiting={fadeOut}
          style={[
            layout.row,
            { gap: 7, minHeight: 23, justifyContent: "center", flexWrap: "wrap" },
          ]}
          accessibilityLiveRegion="polite"
        >
          <Animated.View
            style={[
              {
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: online ? colors.ok : waiting ? colors.blue : colors.sub,
              },
              dot,
            ]}
          />

          <Text kind="caption">{t(statusKey[status])}</Text>

          {online && (
            <View style={[layout.row, { gap: 5 }]}>
              <Icon
                name={
                  charging
                    ? "battery.100.bolt"
                    : battery == null
                      ? "battery.0"
                      : battery <= 20
                        ? "battery.25"
                        : battery <= 50
                          ? "battery.50"
                          : battery <= 80
                            ? "battery.75"
                            : "battery.100"
                }
                color={battery != null && battery <= 20 && !charging ? colors.red : colors.sub}
                size={18}
              />

              <Text kind="caption">
                {battery == null
                  ? t("glasses.batteryUnavailable")
                  : t(charging ? "glasses.batteryCharging" : "glasses.percent", { level: battery })}
              </Text>
            </View>
          )}
        </Animated.View>
      </View>

      <View style={{ alignItems: "center", paddingVertical: 12 }} accessible={false}>
        <Shades width={278} />
      </View>

      {status !== "connected" && (
        <Animated.View
          {...(reduced ? {} : { layout: settle })}
          entering={fadeIn}
          exiting={fadeOut}
          style={[layout.panel, { gap: 12 }]}
        >
          <Text kind="caption" center>
            {t(waitingCopy[status])}
          </Text>

          <Button
            disabled={waiting}
            label={t(
              waiting
                ? statusKey[status]
                : disconnected
                  ? "glasses.glassesSettings"
                  : "glasses.connectGlasses",
            )}
            onPress={disconnected ? settings : pair}
          />
        </Animated.View>
      )}
    </View>
  );
}
