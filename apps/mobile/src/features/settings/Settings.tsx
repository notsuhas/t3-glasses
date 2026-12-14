import { router, type Href } from "expo-router";
import type { SFSymbol } from "expo-symbols";
import { Pressable, View } from "react-native";

import { t } from "../../i18n/setup.ts";
import { user as sample } from "../../state/demo/data.ts";
import { useSettings } from "../../state/preferences.ts";
import { useServer } from "../../state/t3/server.ts";
import { Page } from "../../ui/navigation/Page.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Row } from "../../ui/primitives/Row.tsx";
import { Section } from "../../ui/primitives/Section.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";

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
  const { settings, demo } = useSettings();
  const { host, connected } = useServer();

  const profile = settings.profiles.saved.find(
    (item) => item.id === settings.profiles.activeId,
  )?.name;

  const user = demo ? sample : settings.assistant.userName || settings.assistant.name;

  return (
    <Page title={t("common.settings")} content={{ gap: 12 }}>
      <Pressable style={layout.row} onPress={() => router.push("/settings/profiles")}>
        <View
          style={[
            layout.center,
            { backgroundColor: colors.active, width: 62, height: 62, borderRadius: 31 },
          ]}
        >
          <Text kind="heading">{user[0]}</Text>
        </View>

        <View style={layout.grow}>
          <Text kind="heading">{user}</Text>

          <Text kind="caption">
            {connected ? t("settings.hostConnected", { host }) : t("connection.offline")}
          </Text>
        </View>

        <Icon name="chevron.right" size={16} />
      </Pressable>

      {groups.map((group) => (
        <Section key={group[0]?.[1]}>
          {group.map(([icon, label, path]) => (
            <Row
              key={label}
              compact
              icon={icon}
              label={label}
              value={path === "/settings/profiles" ? profile : undefined}
              onPress={() => router.push(path)}
            />
          ))}
        </Section>
      ))}
    </Page>
  );
}
