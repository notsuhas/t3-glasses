import { useTranslation } from "../../../i18n/setup.ts";
import { useAgent, useSettings } from "../../../state/preferences.ts";
import { useSession } from "../../../state/session.ts";
import { back } from "../../../ui/navigation/actions.ts";
import { Sheet } from "../../../ui/navigation/Sheet.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors } from "../../../ui/theme/tokens.ts";

export function FullAccess() {
  const { t } = useTranslation();

  const { provider } = useAgent();
  const host = useSettings((state) => state.host);
  const setAccess = useSession((state) => state.setAccess);

  function confirm() {
    setAccess(provider);

    back();
  }

  return (
    <Sheet>
      <Text kind="heading" center>
        {t("access.allowFullAccess")}
      </Text>

      <Text
        color={colors.red}
        style={{ padding: 16, borderRadius: 19, backgroundColor: colors.rose }}
      >
        {t("access.providerCouldDeleteFilesRunCommandsAnd", { provider, host })}
      </Text>

      <Button tone="danger" label={t("access.turnOn")} onPress={confirm} />

      <Button tone="soft" label={t("access.keepCurrentMode")} onPress={back} />
    </Sheet>
  );
}
