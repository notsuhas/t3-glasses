import { View } from "react-native";

import { optionLabel, useTranslation } from "../../../i18n/setup.ts";
import { useSession } from "../../../state/session.ts";
import { useAgent, useLaunchMode } from "../../../state/t3/agents.ts";
import { useServer } from "../../../state/t3/server.ts";
import { haptics } from "../../../ui/motion/haptics.ts";
import { back } from "../../../ui/navigation/actions.ts";
import { Sheet } from "../../../ui/navigation/Sheet.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { Icon } from "../../../ui/primitives/Icon.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";

export function FullAccess() {
  const { t } = useTranslation();
  const { provider } = useAgent();
  const { dangerous } = useLaunchMode();
  const { host } = useServer();
  const setAccess = useSession((state) => state.setAccess);

  function confirm() {
    if (!dangerous) return;

    haptics.destructiveConfirm();
    setAccess(provider);
    back();
  }

  return (
    <Sheet>
      <View style={[layout.stack, layout.center]}>
        <View
          style={[
            layout.center,
            { width: 68, height: 68, borderRadius: 34, backgroundColor: colors.rose },
          ]}
        >
          <Icon name="shield" size={36} color={colors.red} />
        </View>
        <Text kind="heading" accessibilityRole="header" center>
          {t("access.allowFullAccess")}
        </Text>
        <Text center>
          {t("access.providerCouldDeleteFilesRunCommandsAnd", {
            provider: optionLabel(provider),
            host,
          })}
        </Text>
      </View>

      <View style={layout.stack}>
        <Button disabled={!dangerous} tone="danger" label={t("access.turnOn")} onPress={confirm} />
        <Button tone="soft" label={t("access.keepCurrentMode")} onPress={back} />
      </View>
    </Sheet>
  );
}
