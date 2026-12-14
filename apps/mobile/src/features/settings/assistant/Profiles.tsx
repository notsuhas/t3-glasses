import { router } from "expo-router";
import { View } from "react-native";

import { useTranslation, optionLabel } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { useSession } from "../../../state/session.ts";
import { useAgent } from "../../../state/t3/agents.ts";
import { useServer } from "../../../state/t3/server.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { Chip } from "../../../ui/primitives/Chip.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { layout } from "../../../ui/theme/tokens.ts";
import { activate } from "./slots.ts";

function edit() {
  router.push("/settings/profile");
}

export function Profiles() {
  const { t } = useTranslation();

  const { settings, update } = useSettings();
  const { saved, activeId } = settings.profiles;
  const profile = saved.find((item) => item.id === activeId)?.name ?? t("assistant.unsaved");
  const { host } = useServer();
  const { provider, model } = useAgent();

  return (
    <Page title={t("assistant.profiles")}>
      <Section title={t("assistant.savedProfiles")} note={t("assistant.profileHint")}>
        {saved.map((item) => (
          <Row
            key={item.name}
            label={item.name}
            selected={item.id === activeId}
            detail={[
              optionLabel(item.brain.agent.providerId ?? ""),
              item.brain.agent.modelId,
              optionLabel(item.speech.voiceId ?? t("assistant.defaultVoice")),
            ].join(" · ")}
            onPress={() => {
              if (item.id === activeId) {
                edit();

                return;
              }

              useSession.getState().setAccess(null);
              update({ settings: activate(settings, item) });
            }}
          />
        ))}
      </Section>

      <Button
        label={t("assistant.newProfile")}
        tone="soft"
        icon="plus"
        onPress={() => router.push({ pathname: "/settings/profile", params: { create: "yes" } })}
      />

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
              engine: optionLabel(settings.speech.stt),
            })}
          </Text>

          <View style={layout.wrap}>
            <Chip
              tone="muted"
              label={optionLabel(settings.speech.voiceId ?? t("assistant.defaultVoice"))}
            />

            <Chip tone="muted" label={settings.brain.project} />
          </View>
        </View>
      </Section>
    </Page>
  );
}
