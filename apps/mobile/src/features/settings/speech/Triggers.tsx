import { Platform } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { startTurn } from "../../../state/speech/turn.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Amount } from "../controls/Amount.tsx";
import { usePreference } from "../controls/preference.ts";
import { Toggle } from "../controls/Toggle.tsx";
import { Row } from "../layout/Row.tsx";
import { Section } from "../layout/Section.tsx";

export function Triggers() {
  const wakeWord = usePreference("triggers", "wakeWord");
  const wakeSensitivity = usePreference("triggers", "wakeSensitivity");
  const captureButton = usePreference("triggers", "captureButton");
  const touchpadDoubleTap = usePreference("triggers", "touchpadDoubleTap");
  const { t } = useTranslation();

  const wakePhrase = useSettings((state) => state.settings.assistant.wakePhrase);

  return (
    <Page title={t("speech.triggers")}>
      <Section title={t("common.voice")}>
        <Toggle
          {...wakeWord}
          label={t("speech.wakeWord")}
          detail={t("speech.listenForPhraseOnPhone", {
            context: Platform.OS,
            phrase: wakePhrase,
          })}
        />

        {wakeWord.value && (
          <Amount
            label={t("speech.sensitivity")}
            {...wakeSensitivity}
            min={0}
            max={1}
            step={0.05}
            format={(value) => t("glasses.percent", { level: Math.round(value * 100) })}
            slider
          />
        )}
      </Section>

      <Section title={t("common.glasses")} note={t("speech.enablingCaptureTakesTheButtonFromThe")}>
        <Toggle
          {...captureButton}
          label={t("speech.captureButton")}
          detail={t("speech.pressOnceToSpeak")}
        />

        <Toggle
          {...touchpadDoubleTap}
          label={t("speech.touchpadDoubleTap")}
          detail={t("speech.stopSpeechAndKeepTheRunGoing")}
        />
      </Section>

      <Section title={t("speech.onPhone", { context: Platform.OS })}>
        <Row
          label={t("speech.actionButtonShortcut")}
          detail={t("speech.holdToStartListening")}
          value={t("speech.try")}
          onPress={() => startTurn()}
        />
      </Section>
    </Page>
  );
}
