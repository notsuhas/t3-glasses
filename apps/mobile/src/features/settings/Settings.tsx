import { router, type Href } from "expo-router";
import type { SFSymbol } from "expo-symbols";
import { View } from "react-native";

import { t } from "../../i18n/setup.ts";
import { user as sample } from "../../state/demo/data.ts";
import { useSettings } from "../../state/preferences.ts";
import { useServer } from "../../state/t3/server.ts";
import { Page } from "../../ui/navigation/Page.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";
import { useHapticPreference, setHapticPreference } from "./controls/haptic-preference.ts";
import { Toggle } from "./controls/Toggle.tsx";
import { Row } from "./layout/Row.tsx";
import { Section } from "./layout/Section.tsx";

const groups: [SFSymbol, string, Href][][] = [
  [
    ["person", t("settings.profiles"), "/settings/profiles"],
    ["sparkles", t("settings.assistant"), "/settings/assistant"],
    ["cube", t("settings.brain"), "/settings/brain"],
    ["bubble.left", t("settings.threads"), "/settings/threads"],
    ["shield", t("common.permissions"), "/settings/permissions"],
  ],
  [
    ["waveform", t("settings.voiceSpeech"), "/settings/speech"],
    ["bolt", t("settings.triggers"), "/settings/triggers"],
    ["eyeglasses", t("common.glasses"), "/settings/wear"],
    ["mic", t("settings.realtime"), "/settings/realtime"],
  ],
  [
    ["server.rack", t("settings.connection"), "/settings/connection"],
    ["bell", t("settings.notifications"), "/settings/notifications"],
    ["lock", t("settings.privacyData"), "/settings/privacy"],
    ["chevron.left.forwardslash.chevron.right", t("settings.developer"), "/settings/developer"],
    ["info.circle", t("settings.about"), "/settings/about"],
  ],
];

export function Settings() {
  const user = useSettings(({ settings, demo }) =>
    demo ? sample : settings.assistant.userName || settings.assistant.name,
  );

  const profile = useSettings(
    ({ settings }) =>
      settings.profiles.saved.find((item) => item.id === settings.profiles.activeId)?.name,
  );

  const { host, connected } = useServer();
  const haptics = useHapticPreference();

  return (
    <Page title={t("common.settings")}>
      <Section>
        <Row
          prominent
          label={user}
          detail={connected ? t("settings.hostConnected", { host }) : t("connection.offline")}
          leading={
            <View
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={[
                layout.center,
                { backgroundColor: colors.active, width: 52, height: 52, borderRadius: 26 },
              ]}
            >
              <Text kind="heading">{Array.from(user.trim())[0]?.toLocaleUpperCase()}</Text>
            </View>
          }
          onPress={() => router.push("/settings/profiles")}
        />
      </Section>

      {groups.map((group) => (
        <Section key={group[0]?.[1]} iconRows>
          {group.map(([icon, label, path]) => (
            <Row
              key={label}
              icon={icon}
              label={label}
              value={path === "/settings/profiles" ? profile : undefined}
              onPress={() => router.push(path)}
            />
          ))}
        </Section>
      ))}

      <Section>
        <Toggle
          label={t("settings.haptics")}
          detail={t("settings.hapticsDetail")}
          value={haptics}
          onChange={setHapticPreference}
        />
      </Section>
    </Page>
  );
}
