import { View } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Chip } from "../../../ui/primitives/Chip.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { layout } from "../../../ui/theme/tokens.ts";
import { Options } from "../controls/Options.tsx";
import { Secret } from "../controls/Secret.tsx";
import { Select } from "../controls/Select.tsx";

export function Realtime() {
  const { t } = useTranslation();

  const gemini = useSettings((state) => state.values.realtime === "geminiLive");
  const service = gemini ? "gemini" : "openai";

  return (
    <Page title={t("speech.realtime")}>
      <Options
        name="realtime"
        title={t("speech.conversationMode")}
        options={[
          ["off", t("speech.useSeparateSpeechAndAgentSteps"), t("speech.default")],
          ["geminiLive", t("speech.sendLiveAudioToGoogle"), t("speech.key")],
          ["openaiRealtime", t("speech.sendLiveAudioToOpenAI"), t("speech.paid")],
        ]}
      />

      <Section title={gemini ? t("speech.geminiSettings") : t("speech.openaiSettings")}>
        <Secret key={service} service={service} />

        <Select
          inline
          name={service + "Voice"}
          title={t("common.voice")}
          options={gemini ? ["puck", "kore", "aoede"] : ["marin", "cedar", "alloy"]}
        />
      </Section>

      <View style={layout.panel}>
        <Text bold>{t("speech.agentsThroughAskT3")}</Text>

        <Text>{t("speech.theVoiceModelCallsAskT3For")}</Text>

        <View style={layout.wrap}>
          <Chip tone="muted" label={t("speech.lowLatency")} />

          <Chip tone="muted" label={t("speech.cloudAudio")} />
        </View>
      </View>
    </Page>
  );
}
