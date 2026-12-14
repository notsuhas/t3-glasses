import { router } from "expo-router";
import { View } from "react-native";
import { useShallow } from "zustand/react/shallow";

import { useTranslation, optionLabel } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { useSession } from "../../../state/session.ts";
import { useAgent } from "../../../state/t3/agents.ts";
import { useServer } from "../../../state/t3/server.ts";
import { haptics } from "../../../ui/motion/haptics.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { Chip } from "../../../ui/primitives/Chip.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { layout } from "../../../ui/theme/tokens.ts";
import { Row } from "../layout/Row.tsx";
import { Section } from "../layout/Section.tsx";
import { useVoiceLabel } from "../speech/phone-voices.ts";
import { activate } from "./slots.ts";

function edit() {
  router.push("/settings/profile");
}

export function Profiles() {
  const { t } = useTranslation();

  const activeId = useSettings((state) => state.settings.profiles.activeId);

  const ids = useSettings(
    useShallow(({ settings }) => settings.profiles.saved.map((item) => item.id)),
  );

  const names = useSettings(
    useShallow(({ settings }) => settings.profiles.saved.map((item) => item.name)),
  );

  const summaries = useSettings(
    useShallow(({ settings }) =>
      settings.profiles.saved.map((item) =>
        [optionLabel(item.brain.agent.providerId ?? ""), item.brain.agent.modelId]
          .filter(Boolean)
          .join(" · "),
      ),
    ),
  );

  const [stt, project] = useSettings(
    useShallow(({ settings }) => [settings.speech.stt, settings.brain.project]),
  );

  const voice = useVoiceLabel();
  const profile = names[ids.findIndex((id) => id === activeId)] ?? t("assistant.unsaved");
  const { host } = useServer();
  const { provider, model } = useAgent();

  function select(id: string) {
    const { settings, update } = useSettings.getState();

    if (id === settings.profiles.activeId) {
      edit();

      return;
    }

    const saved = settings.profiles.saved.find((item) => item.id === id);

    if (saved && update({ settings: activate(settings, saved) })) {
      useSession.getState().setAccess(null);
      haptics.runFinished();
    }
  }

  return (
    <Page title={t("assistant.profiles")}>
      <Section
        title={t("assistant.savedProfiles")}
        note={t(ids.length ? "assistant.profileHint" : "assistant.noSavedProfiles")}
      >
        {ids.map((id, index) => (
          <Row
            key={id}
            label={names[index] ?? t("assistant.unsaved")}
            selected={id === activeId}
            detail={summaries[index]}
            onPress={() => select(id)}
          />
        ))}

        <Row
          label={t("assistant.newProfile")}
          icon="plus"
          onPress={() => router.push({ pathname: "/settings/profile", params: { create: "yes" } })}
        />
      </Section>

      <Section
        title={t("assistant.activeProfile")}
        flat
        action={<Button label={t("assistant.edit")} tone="link" onPress={edit} />}
      >
        <View style={layout.panel}>
          <Text kind="section">{profile}</Text>

          <Text>
            {t("assistant.providerModelOnHostEngineHandlesTranscription", {
              provider: optionLabel(provider),
              model,
              host,
              engine: optionLabel(stt),
            })}
          </Text>

          <View style={layout.wrap}>
            <Chip tone="muted" label={voice} />

            <Chip tone="muted" label={project} />
          </View>
        </View>
      </Section>
    </Page>
  );
}
