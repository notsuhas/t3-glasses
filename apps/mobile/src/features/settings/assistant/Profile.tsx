import { randomUUID } from "expo-crypto";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { TextInput, View } from "react-native";
import { useShallow } from "zustand/react/shallow";

import { useTranslation, optionLabel } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { useAgent } from "../../../state/t3/agents.ts";
import { back } from "../../../ui/navigation/actions.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";
import { Row } from "../layout/Row.tsx";
import { Section } from "../layout/Section.tsx";
import { useVoiceLabel } from "../speech/phone-voices.ts";
import { profileSlots } from "./slots.ts";

export function Profile() {
  const { t } = useTranslation();

  const { create } = useLocalSearchParams<{ create?: string }>();

  const profile = useSettings(
    ({ settings }) =>
      settings.profiles.saved.find((item) => item.id === settings.profiles.activeId)?.name ?? "",
  );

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
  const [draft, rename] = useState(create ? "" : profile);
  const [failed, setFailed] = useState(false);
  const name = draft.trim();

  const duplicate = useSettings(({ settings }) =>
    settings.profiles.saved.some(
      (item) => item.name === name && (create || item.id !== settings.profiles.activeId),
    ),
  );

  function save() {
    const { settings, set } = useSettings.getState();
    const { activeId, saved } = settings.profiles;
    const id = create || !activeId ? randomUUID() : activeId;
    const next = { id, name, ...profileSlots(settings) };

    if (saved.some((item) => item.id !== id && item.name === name)) {
      setFailed(true);

      return;
    }

    if (
      set("profiles", { activeId: id, saved: [...saved.filter((item) => item.id !== id), next] })
    ) {
      back();

      return;
    }

    setFailed(true);
  }

  return (
    <Page
      title={create ? t("assistant.newProfile") : t("assistant.editProfile")}
      end={
        <Button label={t("common.save")} tone="link" disabled={!name || duplicate} onPress={save} />
      }
    >
      <Section>
        <View style={{ paddingVertical: 10, paddingHorizontal: 16 }}>
          <Text kind="caption">{t("assistant.profileName")}</Text>

          <TextInput
            style={layout.input}
            accessibilityLabel={t("assistant.profileName")}
            value={draft}
            onChangeText={(value) => {
              rename(value);
              setFailed(false);
            }}
          />

          {(duplicate || failed) && (
            <Text accessibilityRole="alert" kind="caption" color={colors.red}>
              {t(duplicate ? "assistant.thisNameIsAlreadyTaken" : "assistant.profileSaveFailed")}
            </Text>
          )}
        </View>
      </Section>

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
    </Page>
  );
}
