import { useTranslation } from "../../i18n/setup.ts";
import { useSettings } from "../../state/preferences.ts";
import { Chip } from "../../ui/primitives/Chip.tsx";
import { Text } from "../../ui/primitives/Text.tsx";

export function Registration() {
  const { t } = useTranslation();

  const device = useSettings((state) => state.device);

  return (
    <>
      <Chip
        label={device === "phone" ? t("onboarding.waitingForRegistration") : t("common.connected")}
        icon="eyeglasses"
      />

      <Text kind="caption" center>
        {t("onboarding.registrationIsSimulatedInThisPreview")}
      </Text>
    </>
  );
}
