import { View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useShallow } from "zustand/react/shallow";

import type { TTranslate } from "../../i18n/keys.ts";
import { useTranslation } from "../../i18n/setup.ts";
import { useDevice } from "../../state/native/device.ts";
import { useSettings } from "../../state/preferences.ts";
import { GlassesArt } from "../../ui/art/GlassesArt.tsx";
import { motion } from "../../ui/motion/tokens.ts";
import { Text } from "../../ui/primitives/Text.tsx";
import { layout } from "../../ui/theme/tokens.ts";
import { Battery } from "./Battery.tsx";
import { deriveStatus } from "./status.ts";
import { StatusDot } from "./StatusDot.tsx";
import { usePulse } from "./use-pulse.ts";
import { Waiting } from "./Waiting.tsx";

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

const fadeIn = FadeIn.duration(motion.SMALL);
const fadeOut = FadeOut.duration(motion.EXIT);

export function DeviceHero(props: IDeviceHero) {
  const { pair, settings } = props;
  const { t } = useTranslation();
  const chosen = useSettings((state) => state.settings.glasses.deviceId);

  const { device, status } = useDevice(
    useShallow((state) => deriveStatus(state.devices, state.registration, chosen)),
  );

  const waiting = status === "connecting" || status === "pairing";
  const online = status === "connected";
  const battery = online ? device?.batteryLevel : null;

  const pulse = usePulse(waiting);

  return (
    <View style={{ gap: 16 }}>
      <View style={{ alignItems: "center", gap: 8 }}>
        {device?.name && (
          <Text kind="title" center>
            {device.name}
          </Text>
        )}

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
          <StatusDot online={online} waiting={waiting} pulse={pulse} />

          <Text kind="caption">{t(statusKey[status])}</Text>

          {battery != null && (
            <Battery level={battery} charging={device?.chargingState === "charging"} />
          )}
        </Animated.View>
      </View>

      <View style={{ alignItems: "center", paddingVertical: 12 }} accessible={false}>
        <GlassesArt width={300} />
      </View>

      {status !== "connected" && <Waiting status={status} pair={pair} settings={settings} />}
    </View>
  );
}
