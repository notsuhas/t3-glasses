import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Platform, TextInput, View } from "react-native";

import { useTranslation, optionLabel } from "../../../i18n/setup.ts";
import { useSettings, useAgent } from "../../../state/preferences.ts";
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
  const { profile, values, saved, update } = useSettings();
  const { provider, model, effort } = useAgent();
  const [draft, rename] = useState(create ? "" : profile);

  const name = draft.trim();
  const duplicate = saved.some((item) => item.name === name && (create || profile !== name));

  function save() {
    const next = { name, values: profileSlots(values) };

    update({
      profile: name,
      saved: create ? [...saved, next] : saved.map((item) => (item.name === profile ? next : item)),
    });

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

        <Row
          compact
          label={t("assistant.effort")}
          value={optionLabel(effort)}
          onPress={() => router.push("/effort")}
        />

        <Row
          compact
          label={t("assistant.project")}
          value={String(values.project ?? t("common.appName"))}
          onPress={() => router.push("/settings/brain")}
        />
      </Section>

      <Section title={t("assistant.speech")}>
        <Row
          compact
          label={t("assistant.listenWith")}
          value={optionLabel(
            String(
              values.engine ?? (Platform.OS === "ios" ? "iosSpeechAnalyzer" : "androidSpeech"),
            ),
          )}
          onPress={() => router.push("/settings/speech")}
        />

        <Row
          compact
          label={t("common.voice")}
          value={optionLabel(String(values.voice ?? "ava"))}
          onPress={() => router.push("/settings/voices")}
        />

        <Row
          compact
          label={t("assistant.startTalking")}
          value={String(values.phrase ?? t("common.wakePhrase"))}
          onPress={() => router.push("/settings/triggers")}
        />
      </Section>

      <Section title={t("assistant.behavior")}>
        <Row
          compact
          label={t("assistant.newThread")}
          value={optionLabel(String(values.policy ?? "afterAnIdleGap"))}
          onPress={() => router.push("/settings/threads")}
        />

        <Row
          compact
          label={t("assistant.launchMode")}
          value={optionLabel(String(values.mode ?? "auto"))}
          onPress={() => router.push("/settings/permissions")}
        />
      </Section>
    </Page>
  );
}
