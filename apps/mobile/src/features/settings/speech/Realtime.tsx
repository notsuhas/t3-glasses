import { View } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Chip } from "../../../ui/primitives/Chip.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { layout } from "../../../ui/theme/tokens.ts";
import { Options } from "../controls/Options.tsx";
import { usePreference } from "../controls/preference.ts";
import { Secret } from "../controls/Secret.tsx";
import { Select } from "../controls/Select.tsx";
import { Section } from "../layout/Section.tsx";

export function Realtime() {
  const mode = usePreference("realtime", "mode");
  const { t } = useTranslation();

  const on = mode.value !== "off";
  const gemini = mode.value === "gemini-live";
  const provider = gemini ? "geminiLive" : "openAiRealtime";
  const service = gemini ? "gemini" : "openai";
  const voice = useSettings((state) => state.settings.realtime[provider].voice);

  const voices = gemini
    ? (["puck", "kore", "aoede"] as const)
    : (["marin", "cedar", "alloy"] as const);

  function selectVoice(next: string) {
    const { settings, set } = useSettings.getState();

    set("realtime", { [provider]: { ...settings.realtime[provider], voice: next } });
  }

  return (
    <Page title={t("speech.realtime")}>
      <Options
        {...mode}
        title={t("speech.conversationMode")}
        options={[
          ["off", t("speech.useSeparateSpeechAndAgentSteps"), t("speech.default")],
          ["gemini-live", t("speech.sendLiveAudioToGoogle"), t("speech.key")],
          ["openai-realtime", t("speech.sendLiveAudioToOpenAI"), t("speech.paid")],
        ]}
      />

      {on && (
        <Section title={gemini ? t("speech.geminiSettings") : t("speech.openaiSettings")}>
          <Secret key={service} service={service} />

          <Select
            inline
            value={voice ?? voices[0]}
            onChange={selectVoice}
            title={t("common.voice")}
            options={[...voices]}
          />
        </Section>
      )}

      {on && (
        <Section flat>
          <View style={layout.panel}>
            <Text bold>{t("speech.agentsThroughAskT3")}</Text>

            <Text>{t("speech.theVoiceModelCallsAskT3For")}</Text>

            <View style={layout.wrap}>
              <Chip tone="muted" label={t("speech.lowLatency")} />

              <Chip tone="muted" label={t("speech.cloudAudio")} />
            </View>
          </View>
        </Section>
      )}
    </Page>
  );
}
