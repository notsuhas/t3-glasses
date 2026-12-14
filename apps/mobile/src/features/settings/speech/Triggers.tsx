import { router } from "expo-router";
import { Platform } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors } from "../../../ui/theme/tokens.ts";
import { Select } from "../controls/Select.tsx";
import { Toggle } from "../controls/Toggle.tsx";

export function Triggers() {
  const { t } = useTranslation();

  const values = useSettings((state) => state.values);

  return (
    <Page title={t("speech.triggers")}>
      <Section title={t("common.voice")}>
        <Toggle
          name="wake"
          label={t("speech.wakeWord")}
          enabled
          detail={t(
            Platform.OS === "ios"
              ? "speech.listenForPhraseOnIPhone"
              : "speech.listenForPhraseOnIPhoneAndroid",
            { phrase: String(values.phrase ?? t("common.wakePhrase")) },
          )}
        />

        <Select
          title={t("speech.sensitivity")}
          name="sensitivity"
          initial={"medium"}
          options={["low", "medium", "high"]}
        />

        <Toggle
          name="voiceLaunch"
          label={t("speech.voiceLaunch")}
          enabled
          detail={t("speech.sayStartLaunchToTheGlassesAssistant", {
            launch: String(values.launch ?? t("common.appName")),
          })}
        />
      </Section>

      <Section title={t("common.glasses")}>
        <Toggle
          name="capture"
          label={t("speech.captureButton")}
          detail={t("speech.pressOnceToSpeak")}
        />

        <Toggle
          name="doubleTap"
          label={t("speech.touchpadDoubleTap")}
          detail={t("speech.stopSpeechAndKeepTheRunGoing")}
          enabled
        />
      </Section>

      <Text
        color={colors.red}
        style={{ backgroundColor: colors.rose, padding: 15, borderRadius: 19 }}
      >
        {t("speech.enablingCaptureTakesTheButtonFromThe")}
      </Text>

      <Section title={t(Platform.OS === "ios" ? "speech.onIPhone" : "speech.onIPhoneAndroid")}>
        <Row
          label={t("speech.actionButtonShortcut")}
          detail={t("speech.holdToStartListening")}
          value={t("speech.try")}
          onPress={() => router.push("/voice")}
        />

        <Toggle
          name="inApp"
          label={t("speech.inAppButton")}
          detail={t("speech.showTheBlueVoiceButton")}
          enabled
        />
      </Section>
    </Page>
  );
}
