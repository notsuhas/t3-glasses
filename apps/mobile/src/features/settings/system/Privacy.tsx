import { router } from "expo-router";
import { deleteItemAsync } from "expo-secure-store";
import { Platform, Alert } from "react-native";

import { t } from "../../../i18n/setup.ts";
import { useField, useSettings } from "../../../state/preferences.ts";
import { useSession } from "../../../state/session.ts";
import { tokenKey } from "../../../state/t3/pair.ts";
import { useServer } from "../../../state/t3/server.ts";
import { client } from "../../../state/threads.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { secretKeys } from "../controls/Secret.tsx";
import { Toggle } from "../controls/Toggle.tsx";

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

    useSettings.getState().reset(true);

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
          void clear();
        },
      },
    ],
  );
}

export function Privacy() {
  const field = useField();
  const { host } = useServer();

  return (
    <Page title={t("system.privacyData")}>
      <Section title={t("system.onThisPhone", { context: Platform.OS })}>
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
          {...field("privacy", "diagnosticLogs")}
          detail={t("system.saveEventsLocallyForTroubleshooting")}
        />

        <Toggle
          label={t("system.locationVariable")}
          {...field("privacy", "shareLocation")}
          detail={t("system.shareLocationOnlyInTemplatesThatUse")}
        />
      </Section>

      <Button label={t("system.clearLocalDatavalue")} tone="danger" onPress={confirm} />

      <Text kind="caption">{t("system.yourT3ThreadsStayOnHost", { host })}</Text>
    </Page>
  );
}
