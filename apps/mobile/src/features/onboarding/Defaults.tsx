import { router } from "expo-router";
import { Platform } from "react-native";
import { View } from "react-native";

import { useTranslation, optionLabel } from "../../i18n/setup.ts";
import { useSettings, useAgent } from "../../state/preferences.ts";
import { glasses } from "../../state/preview/data.ts";
import { Row } from "../../ui/primitives/Row.tsx";
import { Section } from "../../ui/primitives/Section.tsx";
import { Text } from "../../ui/primitives/Text.tsx";

export function Defaults() {
  const { t } = useTranslation();

  const { provider, model, effort } = useAgent();
  const { values, device } = useSettings();

  return (
    <View style={{ gap: 20 }}>
      <Section title={t("common.agentModel")}>
        <Row
          icon="cube"
          label={optionLabel(provider)}
          detail={t("onboarding.modelWithEffort", { model, effort: optionLabel(effort) })}
          value={t("common.change")}
          onPress={() => router.push("/picker")}
        />
      </Section>

      <Section title={t("onboarding.spokenReplies")}>
        <Row
          icon="waveform"
          label={optionLabel(String(values.voice ?? "ava"))}
          detail={optionLabel(String(values.engineVoice ?? "phoneVoice"))}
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
          ? t(
              Platform.OS === "ios"
                ? "onboarding.usingThisIPhone"
                : "onboarding.usingThisIPhoneAndroid",
            )
          : t("onboarding.nameConnected", {
              name: t("common.deviceName", { user: glasses.owner }),
            })}
      </Text>
    </View>
  );
}
