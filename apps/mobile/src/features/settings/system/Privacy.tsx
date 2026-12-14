import { router } from "expo-router";
import { deleteItemAsync } from "expo-secure-store";
import { Platform, Alert } from "react-native";

import { t } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { useSession } from "../../../state/session.ts";
import { tokenKey } from "../../../state/t3/pair.ts";
import { useServer } from "../../../state/t3/server.ts";
import { client } from "../../../state/threads.ts";
import { haptics } from "../../../ui/motion/haptics.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { setHapticPreference } from "../controls/haptic-preference.ts";
import { usePreference } from "../controls/preference.ts";
import { secretKeys } from "../controls/Secret.tsx";
import { Toggle } from "../controls/Toggle.tsx";
import { Row } from "../layout/Row.tsx";
import { Section } from "../layout/Section.tsx";
import { clearEventLog } from "./event-log.ts";

async function clear() {
  try {
    await Promise.all(
      [
        ...Object.values(secretKeys),
        ...useSettings.getState().settings.connection.servers.map((item) => tokenKey(item.id)),
      ].map((key) => deleteItemAsync(key)),
    );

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
  const shareLocation = usePreference("privacy", "shareLocation");
  const { host } = useServer();

  return (
    <Page title={t("system.privacyData")}>
      <Section title={t("system.onThisPhone", { context: Platform.OS })} iconRows>
        <Row
          label={t("system.settingsAndProfiles")}
          icon="person"
          value={t("system.local")}
          detail={t("system.voicePreferencesTriggersAndYourInstructionTemplate")}
        />

        <Row
          label={t("system.pairingTokensAndAPIKeys")}
          icon="lock"
          value={t("system.local")}
          detail={t("system.storedSecurely", { context: Platform.OS })}
        />
      </Section>

      <Section title={t("system.onHost", { host })}>
        <Row
          label={t("system.threadsAndAttachments")}
          icon="server.rack"
          value={t("system.t3")}
          detail={t("system.t3KeepsYourMessagesSelectedPhotosRun")}
        />
      </Section>

      <Section title={t("system.optionalData")}>
        <Toggle
          label={t("system.diagnosticLogs")}
          value={diagnosticLogs.value}
          onChange={(enabled) => {
            if (diagnosticLogs.onChange(enabled) && !enabled) clearEventLog();
          }}
          detail={t("system.saveEventsLocallyForTroubleshooting")}
        />

        <Toggle
          label={t("system.locationVariable")}
          {...shareLocation}
          detail={t("system.shareLocationOnlyInTemplatesThatUse")}
        />
      </Section>

      <Section flat note={t("system.yourT3ThreadsStayOnHost", { host })}>
        <Button label={t("system.clearLocalDatavalue")} tone="danger" onPress={confirm} />
      </Section>
    </Page>
  );
}
