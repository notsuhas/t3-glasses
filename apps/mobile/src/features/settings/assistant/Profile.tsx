import { randomUUID } from "expo-crypto";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { TextInput, View } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { back } from "../../../ui/navigation/actions.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";
import { Section } from "../layout/Section.tsx";
import { CurrentSlots } from "./profile/CurrentSlots.tsx";
import { profileSlots } from "./slots.ts";

export function Profile() {
  const { t } = useTranslation();

  const { create } = useLocalSearchParams<{ create?: string }>();

  const profile = useSettings(
    ({ settings }) =>
      settings.profiles.saved.find((item) => item.id === settings.profiles.activeId)?.name ?? "",
  );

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

      <CurrentSlots />
    </Page>
  );
}
