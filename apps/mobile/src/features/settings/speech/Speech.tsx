import { router } from "expo-router";
import { Platform } from "react-native";
import { useShallow } from "zustand/react/shallow";

import { useTranslation, optionLabel } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Options } from "../controls/Options.tsx";
import { usePreference } from "../controls/preference.ts";
import { Select } from "../controls/Select.tsx";
import { Toggle } from "../controls/Toggle.tsx";
import { Row } from "../layout/Row.tsx";
import { Section } from "../layout/Section.tsx";
import { useVoiceLabel } from "./phone-voices.ts";

export function Speech() {
  const stt = usePreference("speech", "stt");
  const language = usePreference("speech", "language");
  const bargeIn = usePreference("speech", "bargeIn");
  const readCodeAloud = usePreference("speech", "readCodeAloud");
  const { t } = useTranslation();

  const [engine, speed] = useSettings(
    useShallow(({ settings }) => [settings.speech.tts, settings.speech.speed]),
  );

  const voice = useVoiceLabel();

  return (
    <Page title={t("speech.voiceSpeech")}>
      <Options
        title={t("speech.speechToText")}
        {...stt}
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
          {...language}
          title={t("common.language")}
          options={["en-US", "en-GB", "en-IN", "es"]}
          note={t("speech.useOneLanguageForRecognition")}
        />
      </Options>

      <Section title={t("speech.speechOutput")}>
        <Row
          label={optionLabel(engine)}
          detail={t("speech.voiceAndSpeed", {
            voice,
            speed: String(speed),
          })}
          icon="speaker.wave.2"
          value={t("common.choose")}
          onPress={() => router.push("/settings/voices")}
        />
      </Section>

      <Section title={t("speech.whileSpeaking")}>
        <Toggle
          {...bargeIn}
          label={t("speech.bargeIn")}
          detail={t("speech.startTalkingToInterruptAReply")}
        />

        <Toggle
          {...readCodeAloud}
          label={t("speech.readCodeAloud")}
          detail={t("speech.includeCodeBlocksInSpokenReplies")}
        />
      </Section>
    </Page>
  );
}
