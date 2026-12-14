import { useTranslation } from "../../i18n/setup.ts";
import { useWearable } from "../../state/native/device.ts";
import { Chip } from "../../ui/primitives/Chip.tsx";

export function Registration() {
  const { t } = useTranslation();

  const { registered } = useWearable();

  return (
    <>
      <Chip
        label={!registered ? t("onboarding.waitingForRegistration") : t("common.connected")}
        icon="eyeglasses"
      />
    </>
  );
}
