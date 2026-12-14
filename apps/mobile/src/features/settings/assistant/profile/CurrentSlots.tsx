import { router } from "expo-router";
import { useShallow } from "zustand/react/shallow";

import { useTranslation, optionLabel } from "../../../../i18n/setup.ts";
import { useSettings } from "../../../../state/preferences.ts";
import { useAgent } from "../../../../state/t3/agents.ts";
import { Row } from "../../layout/Row.tsx";
import { Section } from "../../layout/Section.tsx";
import { useVoiceLabel } from "../../speech/phone-voices.ts";

export function CurrentSlots() {
  const { t } = useTranslation();

  const [project, stt, wakePhrase, policy, launchMode] = useSettings(
    useShallow(({ settings }) => [
      settings.brain.project,
      settings.speech.stt,
      settings.assistant.wakePhrase,
      settings.threads.policy,
      settings.permissions.launchMode,
    ]),
  );

  const voice = useVoiceLabel();
  const { provider, model, effort } = useAgent();

  return (
    <>
      <Section title={t("assistant.agent")}>
        <Row
          label={t("assistant.provider")}
          value={optionLabel(provider)}
          onPress={() => router.push("/picker")}
        />

        <Row label={t("assistant.model")} value={model} onPress={() => router.push("/effort")} />

        {effort ? (
          <Row
            label={t("assistant.effort")}
            value={optionLabel(effort)}
            onPress={() => router.push("/effort")}
          />
        ) : null}

        <Row
          label={t("assistant.project")}
          value={project}
          onPress={() => router.push("/settings/brain")}
        />
      </Section>

      <Section title={t("assistant.speech")}>
        <Row
          label={t("assistant.listenWith")}
          value={optionLabel(stt)}
          onPress={() => router.push("/settings/speech")}
        />

        <Row
          label={t("common.voice")}
          value={voice}
          onPress={() => router.push("/settings/voices")}
        />

        <Row
          label={t("assistant.startTalking")}
          value={wakePhrase}
          onPress={() => router.push("/settings/triggers")}
        />
      </Section>

      <Section title={t("assistant.behavior")}>
        <Row
          label={t("assistant.newThread")}
          value={optionLabel(policy)}
          onPress={() => router.push("/settings/threads")}
        />

        <Row
          label={t("assistant.launchMode")}
          value={optionLabel(launchMode)}
          onPress={() => router.push("/settings/permissions")}
        />
      </Section>
    </>
  );
}
