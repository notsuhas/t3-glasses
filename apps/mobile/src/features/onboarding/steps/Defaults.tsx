import { router } from "expo-router";
import { Platform, StyleSheet, View } from "react-native";

import { optionLabel, useTranslation } from "../../../i18n/setup.ts";
import { useWearable } from "../../../state/native/device.ts";
import { useSettings } from "../../../state/preferences.ts";
import { useAgent } from "../../../state/t3/agents.ts";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { space } from "../../../ui/theme/tokens.ts";
import { Badge } from "../art/Badge.tsx";
import { useFlowApi } from "../flow/store.ts";
import { useActions } from "../flow/use-actions.ts";
import { Frame } from "./Frame.tsx";

const styles = StyleSheet.create({ stack: { gap: space.xl } });

function pickAgent() {
  router.push("/picker");
}

function pickVoice() {
  router.push("/settings/voices");
}

export function Defaults() {
  const { t } = useTranslation();
  const { advance } = useFlowApi();
  const { provider, model, effort } = useAgent();
  const speech = useSettings((state) => state.settings.speech);
  const { device, glasses } = useWearable();

  useActions({ label: t("common.continue"), onPress: advance });

  function sample() {
    router.push({ pathname: "/voice", params: { sample: t("onboarding.sampleText") } });
  }

  return (
    <Frame
      art={<Badge icon="slider.horizontal.3" />}
      title={t("onboarding.pickYourDefaults")}
      body={t("onboarding.defaultsBody")}
    >
      <View style={styles.stack}>
        <Section title={t("common.agentModel")}>
          <Row
            icon="cube"
            label={optionLabel(provider)}
            detail={
              effort
                ? t("onboarding.modelWithEffort", { model, effort: optionLabel(effort) })
                : model
            }
            value={t("common.change")}
            onPress={pickAgent}
          />
        </Section>

        <Section title={t("onboarding.spokenReplies")}>
          <Row
            icon="waveform"
            label={optionLabel(speech.voiceId ?? t("assistant.defaultVoice"))}
            detail={optionLabel(speech.tts)}
            value={t("common.change")}
            onPress={pickVoice}
          />

          <Row
            icon="speaker.wave.2"
            label={t("onboarding.playASample")}
            detail={t("onboarding.theLoginTestPassed")}
            onPress={sample}
          />
        </Section>

        <Text center kind="caption">
          {device === "phone"
            ? t("onboarding.usingThisPhone", { context: Platform.OS })
            : t("onboarding.nameConnected", { name: glasses.name })}
        </Text>
      </View>
    </Frame>
  );
}
