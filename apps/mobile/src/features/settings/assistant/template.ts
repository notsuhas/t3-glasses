import { Platform } from "react-native";
import { useShallow } from "zustand/react/shallow";

import { type TInstructionVariables } from "@repo/core/instructions";

import { t } from "../../../i18n/setup.ts";
import { localTime, zone } from "../../../platform/clock.ts";
import { useWearable } from "../../../state/native/device.ts";
import { useSettings } from "../../../state/preferences.ts";

export function useTemplate() {
  const [name, userName, shareLocation, project, launchMode] = useSettings(
    useShallow(({ settings }) => [
      settings.assistant.name,
      settings.assistant.userName,
      settings.privacy.shareLocation,
      settings.brain.project,
      settings.permissions.launchMode,
    ]),
  );

  const { device, glasses } = useWearable();

  const variables: Required<TInstructionVariables> = {
    assistant_name: name,
    user_name: userName,
    device: device === "phone" ? t("assistant.phone", { context: Platform.OS }) : glasses.name,
    input_mode: t("assistant.voice"),
    output_mode: t("assistant.spoken"),
    local_time: localTime(),
    timezone: zone(),
    location: shareLocation ? t("assistant.unavailable") : t("common.off"),
    project: project,
    runtime_mode: launchMode,
    glasses_battery: device === "phone" ? t("assistant.unavailable") : glasses.battery,
  };

  return variables;
}
