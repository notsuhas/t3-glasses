import { useTranslation, optionLabel } from "../../../../i18n/setup.ts";
import { Row } from "../../layout/Row.tsx";
import { Section } from "../../layout/Section.tsx";
import { usePhoneVoices } from "../phone-voices.ts";

interface IPhoneVoiceList {
  language: string;
  selected: string | undefined;
  hasSelection: boolean;
  onSelect: (id: string | null) => void;
}

export function PhoneVoiceList(props: IPhoneVoiceList) {
  const { language, selected, hasSelection, onSelect } = props;
  const { t } = useTranslation();
  const { data = [], status, refetch } = usePhoneVoices();
  const languageCode = language.split("-")[0];
  const voices = data.filter((voice) => voice.language.split("-")[0] === languageCode);

  const empty = {
    pending: <Row label={t("speech.loadingPhoneVoices")} />,
    error: <Row label={t("speech.voiceListFailed")} onPress={() => void refetch()} />,
    success: <Row label={t("speech.noPhoneVoices")} />,
  };

  return (
    <Section title={optionLabel(language)} note={t("speech.tapAVoiceToHearASample")}>
      <Row
        label={t("assistant.defaultVoice")}
        selected={!hasSelection}
        onPress={() => onSelect(null)}
      />

      {voices.length
        ? voices.map((voice) => (
            <Row
              key={voice.identifier}
              label={voice.name}
              detail={optionLabel(voice.language)}
              selected={selected === voice.identifier}
              onPress={() => onSelect(voice.identifier)}
            />
          ))
        : empty[status]}
    </Section>
  );
}
