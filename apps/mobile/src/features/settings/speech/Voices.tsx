import { router } from "expo-router";
import { Platform } from "react-native";

import { t, optionLabel } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Amount } from "../controls/Amount.tsx";
import { Options } from "../controls/Options.tsx";

function sample() {
  router.push({
    pathname: "/voice",
    params: { sample: t("speech.theLoginTestPassed20TimesIn") },
  });
}

export function Voices() {
  const { values, set, host } = useSettings();

  return (
    <Page title={t("speech.voiceSpeed")}>
      <Options
        title={t("speech.voiceEngine")}
        name="engineVoice"
        options={[
          [
            "phoneVoice",
            t(
              Platform.OS === "ios"
                ? "speech.speakDirectlyOnIPhone"
                : "speech.speakDirectlyOnIPhoneAndroid",
            ),
            t("speech.offline"),
          ],
          ["t3Local", t("speech.generateAudioOnHost", { host }), t("speech.free")],
          ["t3CloudVoices", t("speech.sendReplyTextToAVoiceService"), t("speech.paid")],
        ]}
      />

      <Section
        title={optionLabel(String(values.language ?? "englishUS"))}
        note={t("speech.tapAVoiceToHearASample")}
      >
        {["ava", "samantha", "evan"].map((voice) => (
          <Row
            key={voice}
            icon="speaker.wave.2"
            label={optionLabel(voice)}
            detail={voice === "samantha" ? t("speech.standard") : t("speech.enhanced")}
            selected={(values.voice ?? "ava") === voice}
            onPress={() => {
              set({ voice });

              sample();
            }}
          />
        ))}
      </Section>

      <Section title={t("speech.playback")}>
        <Amount
          slider
          label={t("speech.speed")}
          detail={t("speech.slowerSpeechTakesLonger")}
          name="speed"
          initial={1}
          min={0.5}
          max={2}
          step={0.1}
          unit={t("speech.value")}
        />
      </Section>

      <Button label={t("common.playSample")} tone="soft" icon="waveform" onPress={sample} />
    </Page>
  );
}
