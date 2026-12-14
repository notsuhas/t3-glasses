import { router } from "expo-router";
import { useState } from "react";
import { Alert, Share, TextInput } from "react-native";

import { AppError } from "@repo/core/errors";
import { parseSettings } from "@repo/core/settings";

import { useTranslation, t } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { useSession } from "../../../state/session.ts";
import { haptics } from "../../../ui/motion/haptics.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";
import { setHapticPreference } from "../controls/haptic-preference.ts";
import { usePreference } from "../controls/preference.ts";
import { Toggle } from "../controls/Toggle.tsx";
import { Row } from "../layout/Row.tsx";
import { Section } from "../layout/Section.tsx";
import { clearEventLog } from "./event-log.ts";
import { exportableSettings } from "./exportable-settings.ts";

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
          haptics.destructiveConfirm();
          useSession.getState().setAccess(null);
          useSettings.getState().reset(false);
          setHapticPreference(true);
          clearEventLog();
        },
      },
    ],
  );
}

function setDemo(value: boolean) {
  useSettings.getState().update({ demo: value });
}

async function shareSettings() {
  try {
    const { settings } = useSettings.getState();

    await Share.share({ message: JSON.stringify(exportableSettings(settings), null, 2) });
  } catch {
    useSession.getState().notify(t("system.settingsExportFailed"));
  }
}

export function Developer() {
  const { t } = useTranslation();
  const debugLog = usePreference("developer", "debugLog");
  const demo = useSettings((state) => state.demo);
  const [input, change] = useState<string | null>(null);
  const [error, setError] = useState<"invalid" | "unknown" | "failed">();

  function load() {
    if (!input?.trim()) return;

    try {
      const parsed = parseSettings(JSON.parse(input));

      if (parsed instanceof AppError) {
        setError("unknown");

        return;
      }

      const { settings, update } = useSettings.getState();

      const imported = update({
        settings: {
          ...parsed,
          connection: settings.connection,
          permissions: { ...parsed.permissions, dangerousMode: false },
        },
      });

      if (!imported) {
        setError("failed");

        return;
      }

      useSession.getState().setAccess(null);

      if (!parsed.privacy.diagnosticLogs) clearEventLog();

      change(null);
      setError(undefined);
      haptics.runFinished();
      useSession.getState().notify(t("system.settingsImported"));
    } catch {
      setError("invalid");
    }
  }

  return (
    <Page title={t("system.developer")}>
      <Section title={t("system.diagnostics")}>
        <Toggle
          label={t("system.demo")}
          detail={t("system.demoHint")}
          value={demo}
          onChange={setDemo}
        />

        <Toggle {...debugLog} label={t("system.debugLog")} detail={t("system.debugLogDetail")} />

        <Row
          label={t("system.eventStream")}
          detail={t("system.inspectEventsAsTheyHappen")}
          onPress={() => router.push("/settings/events")}
        />
      </Section>

      <Section title={t("common.settings")} iconRows>
        <Row
          icon="square.and.arrow.up"
          label={t("system.exportSettings")}
          detail={t("system.saveACopyWithoutTokensOrKeys")}
          onPress={() => void shareSettings()}
        />

        <Row
          icon="folder"
          label={t("system.importSettings")}
          detail={t("system.pasteASavedConfiguration")}
          onPress={() => {
            change(input === null ? "" : null);
            setError(undefined);
          }}
        />
      </Section>

      {input !== null && (
        <Section title={t("system.settingsJSON")} flat>
          <TextInput
            multiline
            accessibilityLabel={t("system.settingsJSON")}
            style={[layout.input, layout.field, { minHeight: 100, textAlignVertical: "top" }]}
            value={input}
            autoCapitalize="none"
            autoCorrect={false}
            onChangeText={(value) => {
              change(value);
              setError(undefined);
            }}
          />

          {error && (
            <Text accessibilityRole="alert" kind="caption" color={colors.red}>
              {t(
                error === "invalid"
                  ? "system.pasteValidSettingsJSON"
                  : error === "unknown"
                    ? "system.thisFileContainsUnknownSettings"
                    : "system.settingsImportFailed",
              )}
            </Text>
          )}

          <Button label={t("system.applySettings")} disabled={!input.trim()} onPress={load} />
        </Section>
      )}

      <Section flat note={t("system.resetProfilesAndPreferencesKeepServerPairings")}>
        <Button label={t("system.resetToDefaults")} tone="danger" onPress={reset} />
      </Section>
    </Page>
  );
}
