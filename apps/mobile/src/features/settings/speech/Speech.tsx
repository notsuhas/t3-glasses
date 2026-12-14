import { router } from "expo-router";
import { Platform } from "react-native";

import { useTranslation, optionLabel } from "../../../i18n/setup.ts";
import { useField, useSettings } from "../../../state/preferences.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Options } from "../controls/Options.tsx";
import { Select } from "../controls/Select.tsx";
import { Toggle } from "../controls/Toggle.tsx";

export function Speech() {
  const field = useField();
  const { t } = useTranslation();

  const settings = useSettings((state) => state.settings);

  return (
    <Page title={t("speech.voiceSpeech")}>
      <Options
        title={t("speech.speechToText")}
        {...field("speech", "stt")}
        options={[
          [
            "speech-analyzer",
            t("speech.transcribeOnThisPhone", { context: Platform.OS }),
            t("speech.offline"),
          ],
          ["whisper-on-device", t("speech.downloadAModelAndUseMoreBattery"), t("speech.offline")],
          ["t3Server", t("speech.sendAudioToYourServer"), t("speech.network")],
          ["glassesSpeech", t("speech.useTheGlassesSpeechService"), t("speech.experimental")],
        ]}
      >
        <Select
          inline
          {...field("speech", "language")}
          title={t("common.language")}
          options={["en-US", "en-GB", "en-IN", "es"]}
          note={t("speech.useOneLanguageForRecognition")}
        />
      </Options>

      <Section title={t("speech.speechOutput")}>
        <Row
          label={optionLabel(settings.speech.tts)}
          detail={t("speech.voiceAndSpeed", {
            voice: optionLabel(settings.speech.voiceId ?? t("assistant.defaultVoice")),
            speed: String(settings.speech.speed),
          })}
          icon="speaker.wave.2"
          value={t("common.choose")}
          onPress={() => router.push("/settings/voices")}
        />
      </Section>

      <Section title={t("speech.whileSpeaking")}>
        <Toggle
          {...field("speech", "bargeIn")}
          label={t("speech.bargeIn")}
          detail={t("speech.startTalkingToInterruptAReply")}
        />

        <Toggle
          {...field("speech", "readCodeAloud")}
          label={t("speech.readCodeAloud")}
          detail={t("speech.includeCodeBlocksInSpokenReplies")}
        />
      </Section>
    </Page>
  );
}
