import { router } from "expo-router";
import { Platform } from "react-native";

import { useTranslation, optionLabel } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Options } from "../controls/Options.tsx";
import { Select } from "../controls/Select.tsx";
import { Toggle } from "../controls/Toggle.tsx";

export function Speech() {
  const { t } = useTranslation();

  const values = useSettings((state) => state.values);

  return (
    <Page title={t("speech.voiceSpeech")}>
      <Options
        title={t("speech.speechToText")}
        name="engine"
        options={[
          [
            Platform.OS === "ios" ? "iosSpeechAnalyzer" : "androidSpeech",
            t(
              Platform.OS === "ios"
                ? "speech.transcribeOnThisIPhone"
                : "speech.transcribeOnThisIPhoneAndroid",
            ),
            t("speech.offline"),
          ],
          ["whisperOnDevice", t("speech.downloadAModelAndUseMoreBattery"), t("speech.offline")],
          ["t3Server", t("speech.sendAudioToYourServer"), t("speech.network")],
          ["glassesSpeech", t("speech.useTheGlassesSpeechService"), t("speech.experimental")],
        ]}
      >
        <Select
          inline
          name="language"
          title={t("common.language")}
          options={["englishUS", "englishUK", "englishIndia", "spanish"]}
          note={t("speech.useOneLanguageForRecognition")}
        />
      </Options>

      <Section title={t("speech.speechOutput")}>
        <Row
          label={optionLabel(String(values.engineVoice ?? "phoneVoice"))}
          detail={t("speech.voiceAndSpeed", {
            voice: optionLabel(String(values.voice ?? "ava")),
            speed: String(values.speed ?? 1),
          })}
          icon="speaker.wave.2"
          value={t("common.choose")}
          onPress={() => router.push("/settings/voices")}
        />
      </Section>

      <Section title={t("speech.whileSpeaking")}>
        <Toggle
          name="barge"
          label={t("speech.bargeIn")}
          detail={t("speech.startTalkingToInterruptAReply")}
          enabled
        />

        <Toggle
          name="readCode"
          label={t("speech.readCodeAloud")}
          detail={t("speech.includeCodeBlocksInSpokenReplies")}
        />
      </Section>
    </Page>
  );
}
