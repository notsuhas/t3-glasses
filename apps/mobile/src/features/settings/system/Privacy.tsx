import { router } from "expo-router";
import { deleteItemAsync } from "expo-secure-store";
import { Platform, Alert } from "react-native";

import { t } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { clearSecrets } from "../../../state/secrets.ts";
import { useSession } from "../../../state/session.ts";
import { tokenKey } from "../../../state/t3/pair.ts";
import { useServer } from "../../../state/t3/server.ts";
import { client } from "../../../state/threads.ts";
import { haptics } from "../../../ui/motion/haptics.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { setHapticPreference } from "../controls/haptic-preference.ts";
import { usePreference } from "../controls/preference.ts";
import { Toggle } from "../controls/Toggle.tsx";
import { Section } from "../layout/Section.tsx";
import { clearEventLog } from "./event-log.ts";

async function clear() {
  try {
    await Promise.all([
      clearSecrets(),
      ...useSettings
        .getState()
        .settings.connection.servers.map((item) => deleteItemAsync(tokenKey(item.id))),
    ]);

    useSession.getState().setAccess(null);

    client.clear();
    clearEventLog();

    useSettings.getState().reset(true);
    setHapticPreference(true);

    router.dismissTo("/");
  } catch {
    Alert.alert(t("system.couldntRemoveAllSavedKeysTryAgain"));
  }
}

function confirm() {
  Alert.alert(
    t("system.clearLocalData"),
    t("system.thisRemovesYourSettingsProfilesAndSaved", { context: Platform.OS }),
    [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("system.clear"),
        style: "destructive",
        onPress: () => {
          haptics.destructiveConfirm();
          void clear();
        },
      },
    ],
  );
}

export function Privacy() {
  const diagnosticLogs = usePreference("privacy", "diagnosticLogs");
  const { host } = useServer();

  return (
    <Page title={t("system.privacyData")}>
      <Section title={t("system.optionalData")}>
        <Toggle
          label={t("system.diagnosticLogs")}
          value={diagnosticLogs.value}
          onChange={(enabled) => {
            if (diagnosticLogs.onChange(enabled) && !enabled) clearEventLog();
          }}
          detail={t("system.saveEventsLocallyForTroubleshooting")}
        />
      </Section>

      <Section flat note={t("system.dataLocation", { host, context: Platform.OS })}>
        <Button label={t("system.clearLocalDatavalue")} tone="danger" onPress={confirm} />
      </Section>
    </Page>
  );
}
