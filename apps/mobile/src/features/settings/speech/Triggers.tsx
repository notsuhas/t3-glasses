import { router } from "expo-router";
import { Platform } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { useField, useSettings } from "../../../state/preferences.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors } from "../../../ui/theme/tokens.ts";
import { Amount } from "../controls/Amount.tsx";
import { Toggle } from "../controls/Toggle.tsx";

export function Triggers() {
  const field = useField();
  const { t } = useTranslation();

  const settings = useSettings((state) => state.settings);

  return (
    <Page title={t("speech.triggers")}>
      <Section title={t("common.voice")}>
        <Toggle
          {...field("triggers", "wakeWord")}
          label={t("speech.wakeWord")}
          detail={t("speech.listenForPhraseOnPhone", {
            context: Platform.OS,
            phrase: settings.assistant.wakePhrase,
          })}
        />

        <Amount
          label={t("speech.sensitivity")}
          {...field("triggers", "wakeSensitivity")}
          min={0}
          max={1}
          step={0.05}
          slider
        />

        <Toggle
          {...field("triggers", "heyMeta")}
          label={t("speech.voiceLaunch")}
          detail={t("speech.sayStartLaunchToTheGlassesAssistant", {
            launch: settings.assistant.heyMetaAppName,
          })}
        />
      </Section>

      <Section title={t("common.glasses")}>
        <Toggle
          {...field("triggers", "captureButton")}
          label={t("speech.captureButton")}
          detail={t("speech.pressOnceToSpeak")}
        />

        <Toggle
          {...field("triggers", "touchpadDoubleTap")}
          label={t("speech.touchpadDoubleTap")}
          detail={t("speech.stopSpeechAndKeepTheRunGoing")}
        />
      </Section>

      <Text
        color={colors.red}
        style={{ backgroundColor: colors.rose, padding: 15, borderRadius: 19 }}
      >
        {t("speech.enablingCaptureTakesTheButtonFromThe")}
      </Text>

      <Section title={t("speech.onPhone", { context: Platform.OS })}>
        <Row
          label={t("speech.actionButtonShortcut")}
          detail={t("speech.holdToStartListening")}
          value={t("speech.try")}
          onPress={() => router.push("/voice")}
        />

        <Toggle
          {...field("triggers", "inApp")}
          label={t("speech.inAppButton")}
          detail={t("speech.showTheBlueVoiceButton")}
        />
      </Section>
    </Page>
  );
}
