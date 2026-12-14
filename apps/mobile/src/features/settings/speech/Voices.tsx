import { Platform } from "react-native";

import { useTranslation, optionLabel } from "../../../i18n/setup.ts";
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
import { useVoicePreview } from "./use-voice-preview.ts";

export function Voices() {
  const { t } = useTranslation();
  const tts = usePreference("speech", "tts");
  const speed = usePreference("speech", "speed");
  const voiceId = usePreference("speech", "voiceId");
  const language = useSettings((state) => state.settings.speech.language);
  const { host } = useServer();
  const { data = [], isPending, isError, refetch } = usePhoneVoices();
  const { play, cancel, playing, failed } = useVoicePreview(speed.value, language);
  const selected = findPhoneVoice(data, voiceId.value);
  const languageCode = language.split("-")[0];
  const voices = data.filter((voice) => voice.language.split("-")[0] === languageCode);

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
          label={t(playing ? "speech.stopSample" : "speech.playPhoneSample")}
          icon={playing ? "stop.fill" : "waveform"}
          onPress={playing ? cancel : () => void play(selected?.identifier)}
        />
      </Section>

      {failed && (
        <Text accessibilityRole="alert" color={colors.red}>
          {t("speech.voicePreviewFailed")}
        </Text>
      )}

      {tts.value === "phone" && (
        <Section title={optionLabel(language)} note={t("speech.tapAVoiceToHearASample")}>
          <Row
            label={t("assistant.defaultVoice")}
            selected={!voiceId.value}
            onPress={() => {
              voiceId.onChange(null);
              void play();
            }}
          />

          {isPending && <Row label={t("speech.loadingPhoneVoices")} />}

          {isError && <Row label={t("speech.voiceListFailed")} onPress={() => void refetch()} />}

          {!isPending && !isError && !voices.length && <Row label={t("speech.noPhoneVoices")} />}

          {voices.map((voice) => (
            <Row
              key={voice.identifier}
              label={voice.name}
              detail={optionLabel(voice.language)}
              selected={selected?.identifier === voice.identifier}
              onPress={() => {
                voiceId.onChange(voice.identifier);
                void play(voice.identifier);
              }}
            />
          ))}
        </Section>
      )}
    </Page>
  );
}
