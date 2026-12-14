import { Platform } from "react-native";

import { DEFAULT_INSTRUCTIONS, type TInstructionVariables } from "@repo/core/instructions";

import { t } from "../../../i18n/setup.ts";
import { localTime, zone } from "../../../platform/clock.ts";
import { useSettings } from "../../../state/preferences.ts";
import { glasses, user } from "../../../state/preview/data.ts";

export function useTemplate() {
  const { values, device } = useSettings();

  const variables: Required<TInstructionVariables> = {
    assistant_name: String(values.assistant ?? t("common.appName")),
    user_name: user,
    device:
      device === "phone"
        ? t(Platform.OS === "ios" ? "assistant.iphone" : "assistant.iphoneAndroid")
        : t("common.deviceName", { user: glasses.owner }),
    input_mode: t("assistant.voice"),
    output_mode: t("assistant.spoken"),
    local_time: localTime(),
    timezone: zone(),
    location: values.location ? t("assistant.unavailable") : t("common.off"),
    project: String(values.project ?? t("common.appName")),
    runtime_mode: String(values.mode ?? "auto"),
    glasses_battery: device === "phone" ? t("assistant.unavailable") : glasses.battery,
  };

  return { source: String(values.instructions ?? DEFAULT_INSTRUCTIONS), variables };
}
