import { Platform } from "react-native";

import { useTranslation } from "../../../../i18n/setup.ts";
import { useSettings } from "../../../../state/preferences.ts";
import { Page } from "../../../../ui/navigation/Page.tsx";
import { Options } from "../../controls/Options.tsx";
import { usePreference } from "../../controls/preference.ts";
import { usePhoneVoices, findPhoneVoice } from "../phone-voices.ts";
import { PhoneVoiceList } from "./PhoneVoiceList.tsx";
import { Playback } from "./Playback.tsx";
import { useVoicePreview } from "./use-voice-preview.ts";

// A voice belongs to its engine, so switching engines starts from that engine's default.
function selectEngine(tts: string) {
  const { settings, set } = useSettings.getState();

  return settings.speech.tts === tts || set("speech", { tts, voiceId: null });
}

export function Voices() {
  const { t } = useTranslation();
  const tts = usePreference("speech", "tts");
  const speed = usePreference("speech", "speed");
  const voiceId = usePreference("speech", "voiceId");
  const language = useSettings((state) => state.settings.speech.language);
  const { data = [] } = usePhoneVoices();
  const preview = useVoicePreview(speed.value, language);
  const selected = findPhoneVoice(data, voiceId.value)?.identifier;

  return (
    <Page title={t("speech.voiceSpeed")}>
      <Options
        title={t("speech.voiceEngine")}
        value={tts.value}
        onChange={selectEngine}
        options={[
          [
            "phone",
            t("speech.speakDirectlyOnPhone", { context: Platform.OS }),
            t("speech.offline"),
          ],
          ["kokoro", t("speech.downloadAModelAndUseMoreBattery"), t("speech.offline")],
          ["t3", t("speech.speakWithT3")],
        ]}
      />

      <Playback speed={speed} preview={preview} selected={selected} />

      {tts.value === "phone" && (
        <PhoneVoiceList
          language={language}
          selected={selected}
          hasSelection={!!voiceId.value}
          onSelect={(id) => {
            voiceId.onChange(id);
            void preview.play(id);
          }}
        />
      )}
    </Page>
  );
}
