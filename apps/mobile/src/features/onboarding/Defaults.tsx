import { router } from "expo-router";
import { Platform, View } from "react-native";

import { useTranslation, optionLabel } from "../../i18n/setup.ts";
import { useWearable } from "../../state/native/device.ts";
import { useSettings } from "../../state/preferences.ts";
import { useAgent } from "../../state/t3/agents.ts";
import { Row } from "../../ui/primitives/Row.tsx";
import { Section } from "../../ui/primitives/Section.tsx";
import { Text } from "../../ui/primitives/Text.tsx";

export function Defaults() {
  const { t } = useTranslation();

  const { provider, model, effort } = useAgent();
  const { settings } = useSettings();
  const { device, glasses } = useWearable();

  return (
    <View style={{ gap: 20 }}>
      <Section title={t("common.agentModel")}>
        <Row
          icon="cube"
          label={optionLabel(provider)}
          detail={
            effort ? t("onboarding.modelWithEffort", { model, effort: optionLabel(effort) }) : model
          }
          value={t("common.change")}
          onPress={() => router.push("/picker")}
        />
      </Section>

      <Section title={t("onboarding.spokenReplies")}>
        <Row
          icon="waveform"
          label={optionLabel(settings.speech.voiceId ?? t("assistant.defaultVoice"))}
          detail={optionLabel(settings.speech.tts)}
          value={t("common.change")}
          onPress={() => router.push("/settings/voices")}
        />

        <Row
          label={t("onboarding.playASample")}
          detail={t("onboarding.theLoginTestPassed")}
          icon="speaker.wave.2"
          onPress={() =>
            router.push({
              pathname: "/voice",
              params: { sample: t("onboarding.sampleText") },
            })
          }
        />
      </Section>

      <Text center kind="caption">
        {device === "phone"
          ? t("onboarding.usingThisPhone", { context: Platform.OS })
          : t("onboarding.nameConnected", {
              name: glasses.name,
            })}
      </Text>
    </View>
  );
}
