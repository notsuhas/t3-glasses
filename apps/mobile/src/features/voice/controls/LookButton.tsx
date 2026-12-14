import { Pressable } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { useDevice } from "../../../state/native/device.ts";
import { useSettings } from "../../../state/preferences.ts";
import { Glass } from "../../../ui/glass/Glass.tsx";
import { Icon } from "../../../ui/primitives/Icon.tsx";
import { layout } from "../../../ui/theme/tokens.ts";

interface ILookButton {
  looking: boolean;
  look: () => void;
}

export function LookButton(props: ILookButton) {
  const { looking, look } = props;
  const { t } = useTranslation();
  const demo = useSettings((state) => state.demo);
  const deviceId = useSettings((state) => state.settings.glasses.deviceId);

  const canLook = useDevice((state) =>
    state.devices.some(
      (item) => item.linkState === "connected" && (!deviceId || item.deviceId === deviceId),
    ),
  );

  const unavailable = !(demo || canLook);
  const disabled = unavailable || looking;

  return (
    <Glass interactive>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t(unavailable ? "voice.lookUnavailable" : "voice.takeLook")}
        accessibilityState={{ busy: looking, disabled }}
        disabled={disabled}
        onPress={look}
        style={({ pressed }) => [layout.circle, { opacity: disabled || pressed ? 0.45 : 1 }]}
      >
        <Icon name="camera" />
      </Pressable>
    </Glass>
  );
}
