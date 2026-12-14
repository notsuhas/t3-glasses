import { router } from "expo-router";
import { deleteItemAsync } from "expo-secure-store";
import { Platform } from "react-native";
import { Alert } from "react-native";

import { t } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { useSession } from "../../../state/session.ts";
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
    await Promise.all(Object.values(secretKeys).map((key) => deleteItemAsync(key)));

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
    t(
      Platform.OS === "ios"
        ? "system.thisRemovesYourSettingsProfilesAndSaved"
        : "system.thisRemovesYourSettingsProfilesAndSavedAndroid",
    ),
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
  const host = useSettings((state) => state.host);

  return (
    <Page title={t("system.privacyData")}>
      <Section
        title={t(Platform.OS === "ios" ? "system.onThisIPhone" : "system.onThisIPhoneAndroid")}
      >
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
          detail={t(
            Platform.OS === "ios"
              ? "system.storedInTheIPhoneKeychain"
              : "system.storedInTheIPhoneKeychainAndroid",
          )}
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
          name="debug"
          detail={t("system.saveEventsLocallyForTroubleshooting")}
        />

        <Toggle
          label={t("system.locationVariable")}
          name="location"
          detail={t("system.shareLocationOnlyInTemplatesThatUse")}
        />
      </Section>

      <Button label={t("system.clearLocalDatavalue")} tone="danger" onPress={confirm} />

      <Text kind="caption">{t("system.yourT3ThreadsStayOnHost", { host })}</Text>
    </Page>
  );
}
