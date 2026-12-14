import { router } from "expo-router";
import { useState } from "react";
import { Platform } from "react-native";
import { Alert, Share, TextInput } from "react-native";

import { t } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { useSession } from "../../../state/session.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { layout } from "../../../ui/theme/tokens.ts";
import { Toggle } from "../controls/Toggle.tsx";
import { preferences } from "../model.ts";

function reset() {
  Alert.alert(
    t("system.resetProfilesAndPreferences"),
    t("system.serverPairingsAndSavedKeysWillStay"),
    [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("system.reset"),
        style: "destructive",
        onPress: () => {
          useSession.getState().setAccess(null);

          useSettings.getState().reset(false);
        },
      },
    ],
  );
}

export function Developer() {
  const { values, set } = useSettings();
  const { notify } = useSession();
  const [input, change] = useState<string | null>(null);

  function load() {
    if (!input) return;

    try {
      const parsed = preferences.parse(JSON.parse(input));

      const known = Object.keys(parsed).every(
        (key) => Object.hasOwn(values, key) && typeof values[key] === typeof parsed[key],
      );

      if (!known) {
        notify(t("system.thisFileContainsUnknownSettings"));

        return;
      }

      set(parsed);

      change(null);

      notify(t("system.settingsImported"));
    } catch {
      notify(t("system.pasteValidSettingsJSON"));
    }
  }

  return (
    <Page title={t("system.developer")}>
      <Section title={t("system.diagnostics")}>
        <Toggle
          name="debug"
          label={t("system.debugLog")}
          detail={t(
            Platform.OS === "ios"
              ? "system.writeDiagnosticEventsToThisIPhone"
              : "system.writeDiagnosticEventsToThisIPhoneAndroid",
          )}
        />

        <Row
          label={t("system.eventStream")}
          detail={t("system.inspectEventsAsTheyHappen")}
          value={t("system.view")}
          onPress={() => router.push("/settings/events")}
        />
      </Section>

      <Section title={t("system.glassesIntegration")}>
        <Row
          label={t("system.companionAppID")}
          detail={t("system.registrationHint")}
          value={t("system.preview")}
        />

        <Row
          label={t("system.clientToken")}
          detail={t("system.usedByTheGlassesSDK")}
          value={t("system.preview")}
        />
      </Section>

      <Section title={t("common.settings")}>
        <Row
          icon="square.and.arrow.up"
          label={t("system.exportSettings")}
          detail={t("system.saveACopyWithoutTokensOrKeys")}
          onPress={() => {
            void Share.share({ message: JSON.stringify(values, null, 2) });
          }}
        />

        <Row
          icon="folder"
          label={t("system.importSettings")}
          detail={t("system.pasteASavedConfiguration")}
          onPress={() => change(input === null ? "" : null)}
        />
      </Section>

      {input !== null && (
        <>
          <TextInput
            multiline
            accessibilityLabel={t("system.settingsJSON")}
            style={[layout.input, layout.field]}
            value={input}
            autoCapitalize="none"
            autoCorrect={false}
            onChangeText={change}
          />

          <Button label={t("system.applySettings")} onPress={load} />
        </>
      )}

      <Button label={t("system.resetToDefaults")} tone="danger" onPress={reset} />

      <Text kind="caption">{t("system.resetProfilesAndPreferencesKeepServerPairings")}</Text>
    </Page>
  );
}
