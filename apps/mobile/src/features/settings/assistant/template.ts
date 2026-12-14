import { Platform } from "react-native";

import { type TInstructionVariables } from "@repo/core/instructions";

import { t } from "../../../i18n/setup.ts";
import { localTime, zone } from "../../../platform/clock.ts";
import { useWearable } from "../../../state/native/device.ts";
import { useSettings } from "../../../state/preferences.ts";

export function useTemplate() {
  const { settings } = useSettings();
  const { device, glasses } = useWearable();

  const variables: Required<TInstructionVariables> = {
    assistant_name: settings.assistant.name,
    user_name: settings.assistant.userName,
    device: device === "phone" ? t("assistant.phone", { context: Platform.OS }) : glasses.name,
    input_mode: t("assistant.voice"),
    output_mode: t("assistant.spoken"),
    local_time: localTime(),
    timezone: zone(),
    location: settings.privacy.shareLocation ? t("assistant.unavailable") : t("common.off"),
    project: settings.brain.project,
    runtime_mode: settings.permissions.launchMode,
    glasses_battery: device === "phone" ? t("assistant.unavailable") : glasses.battery,
  };

  return { source: settings.assistant.globalInstructions, variables };
}
