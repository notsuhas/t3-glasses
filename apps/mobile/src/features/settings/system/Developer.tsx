import { router } from "expo-router";
import { useState } from "react";
import { Platform, Alert, Share, TextInput } from "react-native";

import { AppError } from "@repo/core/errors";
import { parseSettings } from "@repo/core/settings";

import { t } from "../../../i18n/setup.ts";
import { useField, useSettings } from "../../../state/preferences.ts";
import { useSession } from "../../../state/session.ts";
import { Switch } from "../../../ui/controls/Switch.tsx";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { layout } from "../../../ui/theme/tokens.ts";
import { Toggle } from "../controls/Toggle.tsx";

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
  const field = useField();
  const { settings, demo, update } = useSettings();
  const { notify } = useSession();
  const [input, change] = useState<string | null>(null);

  function load() {
    if (!input) return;

    try {
      const parsed = parseSettings(JSON.parse(input));

      if (parsed instanceof AppError) {
        notify(t("system.thisFileContainsUnknownSettings"));

        return;
      }

      useSession.getState().setAccess(null);

      update({
        settings: {
          ...parsed,
          connection: settings.connection,
          permissions: { ...parsed.permissions, dangerousMode: false },
        },
      });

      change(null);

      notify(t("system.settingsImported"));
    } catch {
      notify(t("system.pasteValidSettingsJSON"));
    }
  }

  return (
    <Page title={t("system.developer")}>
      <Section title={t("system.diagnostics")}>
        <Row
          label={t("system.demo")}
          detail={t("system.demoHint")}
          end={
            <Switch
              label={t("system.demo")}
              value={demo}
              onChange={(value) => update({ demo: value })}
            />
          }
        />
        <Toggle
          {...field("developer", "debugLog")}
          label={t("system.debugLog")}
          detail={t("system.writeDiagnosticEventsToThisPhone", { context: Platform.OS })}
        />

        <Row
          label={t("system.eventStream")}
          detail={t("system.inspectEventsAsTheyHappen")}
          value={t("system.view")}
          onPress={() => router.push("/settings/events")}
        />
      </Section>

      <Section title={t("common.settings")}>
        <Row
          icon="square.and.arrow.up"
          label={t("system.exportSettings")}
          detail={t("system.saveACopyWithoutTokensOrKeys")}
          onPress={() => {
            void Share.share({
              message: JSON.stringify({ ...settings, connection: undefined }, null, 2),
            });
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
