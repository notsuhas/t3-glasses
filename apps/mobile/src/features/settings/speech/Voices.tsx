import { Platform } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { useServer } from "../../../state/t3/server.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors } from "../../../ui/theme/tokens.ts";
import { Amount } from "../controls/Amount.tsx";
import { Options } from "../controls/Options.tsx";
import { usePreference } from "../controls/preference.ts";
import { Row } from "../layout/Row.tsx";
import { Section } from "../layout/Section.tsx";
import { usePhoneVoices, findPhoneVoice } from "./phone-voices.ts";
import { PhoneVoiceList } from "./PhoneVoiceList.tsx";
import { useVoicePreview } from "./use-voice-preview.ts";

export function Voices() {
  const { t } = useTranslation();
  const tts = usePreference("speech", "tts");
  const speed = usePreference("speech", "speed");
  const voiceId = usePreference("speech", "voiceId");
  const language = useSettings((state) => state.settings.speech.language);
  const { host } = useServer();
  const { data = [] } = usePhoneVoices();
  const { play, cancel, playing, failed } = useVoicePreview(speed.value, language);
  const selected = findPhoneVoice(data, voiceId.value)?.identifier;

  const preview = playing
    ? { label: t("speech.stopSample"), onPress: cancel }
    : { label: t("speech.playPhoneSample"), onPress: () => void play(selected) };

  return (
    <Page title={t("speech.voiceSpeed")}>
      <Options
        title={t("speech.voiceEngine")}
        {...tts}
        options={[
          [
            "phone",
            t("speech.speakDirectlyOnPhone", { context: Platform.OS }),
            t("speech.offline"),
          ],
          ["kokoro", t("speech.downloadAModelAndUseMoreBattery"), t("speech.offline")],
          ["t3Local", t("speech.generateAudioOnHost", { host }), t("speech.free")],
          ["t3CloudVoices", t("speech.sendReplyTextToAVoiceService"), t("speech.paid")],
        ]}
      />

      <Section title={t("speech.playback")}>
        <Amount
          slider
          label={t("speech.speed")}
          detail={t("speech.slowerSpeechTakesLonger")}
          {...speed}
          min={0.5}
          max={2}
          step={0.1}
          unit={t("speech.value")}
        />

        <Row
          label={preview.label}
          icon={playing ? "stop.fill" : "waveform"}
          onPress={preview.onPress}
        />
      </Section>

      {failed && (
        <Text accessibilityRole="alert" color={colors.red}>
          {t("speech.voicePreviewFailed")}
        </Text>
      )}

      {tts.value === "phone" && (
        <PhoneVoiceList
          language={language}
          selected={selected}
          hasSelection={!!voiceId.value}
          onSelect={(id) => {
            voiceId.onChange(id);
            void play(id);
          }}
        />
      )}
    </Page>
  );
}
