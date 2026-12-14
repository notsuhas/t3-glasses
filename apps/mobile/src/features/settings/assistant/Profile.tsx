import { randomUUID } from "expo-crypto";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { TextInput, View } from "react-native";

import { useTranslation, optionLabel } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { useAgent } from "../../../state/t3/agents.ts";
import { back } from "../../../ui/navigation/actions.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { layout } from "../../../ui/theme/tokens.ts";
import { profileSlots } from "./slots.ts";

export function Profile() {
  const { t } = useTranslation();

  const { create } = useLocalSearchParams<{ create?: string }>();
  const { settings, set } = useSettings();
  const { saved, activeId } = settings.profiles;
  const profile = saved.find((item) => item.id === activeId)?.name ?? "";
  const { provider, model, effort } = useAgent();
  const [draft, rename] = useState(create ? "" : profile);

  const name = draft.trim();
  const duplicate = saved.some((item) => item.name === name && (create || profile !== name));

  function save() {
    const id = create || !activeId ? randomUUID() : activeId;
    const next = { id, name, ...profileSlots(settings) };

    set("profiles", { activeId: id, saved: [...saved.filter((item) => item.id !== id), next] });
    back();
  }

  return (
    <Page
      title={create ? t("assistant.newProfile") : t("assistant.editProfile")}
      end={
        <Button label={t("common.save")} tone="link" disabled={!name || duplicate} onPress={save} />
      }
    >
      <Section>
        <View style={{ paddingVertical: 10 }}>
          <Text kind="caption">{t("assistant.profileName")}</Text>

          <TextInput
            style={layout.input}
            accessibilityLabel={t("assistant.profileName")}
            value={draft}
            onChangeText={rename}
          />

          {duplicate && <Text kind="caption">{t("assistant.thisNameIsAlreadyTaken")}</Text>}
        </View>
      </Section>

      <Section title={t("assistant.agent")}>
        <Row
          compact
          label={t("assistant.provider")}
          value={optionLabel(provider)}
          onPress={() => router.push("/picker")}
        />

        <Row
          compact
          label={t("assistant.model")}
          value={model}
          onPress={() => router.push("/effort")}
        />

        {effort ? (
          <Row
            compact
            label={t("assistant.effort")}
            value={optionLabel(effort)}
            onPress={() => router.push("/effort")}
          />
        ) : null}

        <Row
          compact
          label={t("assistant.project")}
          value={settings.brain.project}
          onPress={() => router.push("/settings/brain")}
        />
      </Section>

      <Section title={t("assistant.speech")}>
        <Row
          compact
          label={t("assistant.listenWith")}
          value={optionLabel(settings.speech.stt)}
          onPress={() => router.push("/settings/speech")}
        />

        <Row
          compact
          label={t("common.voice")}
          value={optionLabel(settings.speech.voiceId ?? t("assistant.defaultVoice"))}
          onPress={() => router.push("/settings/voices")}
        />

        <Row
          compact
          label={t("assistant.startTalking")}
          value={settings.assistant.wakePhrase}
          onPress={() => router.push("/settings/triggers")}
        />
      </Section>

      <Section title={t("assistant.behavior")}>
        <Row
          compact
          label={t("assistant.newThread")}
          value={optionLabel(settings.threads.policy)}
          onPress={() => router.push("/settings/threads")}
        />

        <Row
          compact
          label={t("assistant.launchMode")}
          value={optionLabel(settings.permissions.launchMode)}
          onPress={() => router.push("/settings/permissions")}
        />
      </Section>
    </Page>
  );
}
