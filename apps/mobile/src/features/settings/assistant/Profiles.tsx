import { router } from "expo-router";
import { Platform, View } from "react-native";

import { useTranslation, optionLabel } from "../../../i18n/setup.ts";
import { useAgent, useSettings } from "../../../state/preferences.ts";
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

  const { profile, values, saved, update, host } = useSettings();
  const { provider, model } = useAgent();

  return (
    <Page title={t("assistant.profiles")}>
      <Section title={t("assistant.savedProfiles")} note={t("assistant.profileHint")}>
        {saved.map((item) => (
          <Row
            key={item.name}
            label={item.name}
            selected={item.name === profile}
            detail={[
              optionLabel(String(item.values.provider)),
              item.values.model,
              optionLabel(String(item.values.voice ?? "ava")),
            ].join(" · ")}
            onPress={() => {
              if (item.name === profile) {
                edit();

                return;
              }

              update({ profile: item.name, values: activate(values, item.values) });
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
              engine: optionLabel(
                String(
                  values.engine ?? (Platform.OS === "ios" ? "iosSpeechAnalyzer" : "androidSpeech"),
                ),
              ),
            })}
          </Text>

          <View style={layout.wrap}>
            <Chip tone="muted" label={optionLabel(String(values.voice ?? "ava"))} />

            <Chip tone="muted" label={String(values.project ?? t("common.appName"))} />
          </View>
        </View>
      </Section>
    </Page>
  );
}
