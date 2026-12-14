import { useTranslation } from "../../../../i18n/setup.ts";
import { Text } from "../../../../ui/primitives/Text.tsx";
import { colors } from "../../../../ui/theme/tokens.ts";
import { Amount } from "../../controls/Amount.tsx";
import type { usePreference } from "../../controls/preference.ts";
import { Row } from "../../layout/Row.tsx";
import { Section } from "../../layout/Section.tsx";
import type { useVoicePreview } from "./use-voice-preview.ts";

interface IPlayback {
  speed: ReturnType<typeof usePreference<"speech", "speed">>;
  preview: ReturnType<typeof useVoicePreview>;
  selected: string | undefined;
}

export function Playback(props: IPlayback) {
  const { speed, preview, selected } = props;
  const { play, cancel, playing, failed } = preview;
  const { t } = useTranslation();

  const action = playing
    ? { label: t("speech.stopSample"), onPress: cancel }
    : { label: t("speech.playPhoneSample"), onPress: () => void play(selected) };

  return (
    <>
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
          label={action.label}
          icon={playing ? "stop.fill" : "waveform"}
          onPress={action.onPress}
        />
      </Section>

      {failed && (
        <Text accessibilityRole="alert" color={colors.red}>
          {t("speech.voicePreviewFailed")}
        </Text>
      )}
    </>
  );
}
