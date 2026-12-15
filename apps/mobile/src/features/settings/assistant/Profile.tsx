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
import { profileSlots } from "./slots.ts";

type TProfiles = ReturnType<typeof useSettings.getState>["settings"]["profiles"];

function taken(profiles: TProfiles, name: string, create: boolean) {
  return profiles.saved.some(
    (item) => item.name === name && (create || item.id !== profiles.activeId),
  );
}

function saveProfile(name: string, create: boolean) {
  const { settings, set } = useSettings.getState();
  const { activeId, saved } = settings.profiles;
  const id = create || !activeId ? randomUUID() : activeId;

  if (taken(settings.profiles, name, create)) return false;

  const next = { id, name, ...profileSlots(settings) };

  return set("profiles", {
    activeId: id,
    saved: [...saved.filter((item) => item.id !== id), next],
  });
}

interface INameField {
  value: string;
  duplicate: boolean;
  failed: boolean;
  onChange: (value: string) => void;
}

function NameField(props: INameField) {
  const { value, duplicate, failed, onChange } = props;
  const { t } = useTranslation();

  return (
    <View style={{ paddingVertical: 10, paddingHorizontal: 16 }}>
      <Text kind="caption">{t("assistant.profileName")}</Text>

      <TextInput
        style={layout.input}
        accessibilityLabel={t("assistant.profileName")}
        value={value}
        onChangeText={onChange}
      />

      {(duplicate || failed) && (
        <Text accessibilityRole="alert" kind="caption" color={colors.red}>
          {t(duplicate ? "assistant.thisNameIsAlreadyTaken" : "assistant.profileSaveFailed")}
        </Text>
      )}
    </View>
  );
}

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

  const duplicate = useSettings(({ settings }) => taken(settings.profiles, name, !!create));

  function save() {
    if (saveProfile(name, !!create)) back();
    else setFailed(true);
  }

  return (
    <Page
      title={create ? t("assistant.newProfile") : t("assistant.editProfile")}
      end={
        <Button label={t("common.save")} tone="link" disabled={!name || duplicate} onPress={save} />
      }
    >
      <Section>
        <NameField
          value={draft}
          duplicate={duplicate}
          failed={failed}
          onChange={(value) => {
            rename(value);
            setFailed(false);
          }}
        />
      </Section>
    </Page>
  );
}
