import { router } from "expo-router";
import type { SFSymbol } from "expo-symbols";
import { Platform, Pressable, View } from "react-native";

import { useTranslation, optionLabel } from "../../i18n/setup.ts";
import { useWearable } from "../../state/native/device.ts";
import { useSettings } from "../../state/preferences.ts";
import { Look } from "../../ui/art/Look.tsx";
import { Shades } from "../../ui/art/Shades.tsx";
import { Glass } from "../../ui/glass/Glass.tsx";
import { Group } from "../../ui/glass/Group.tsx";
import { newChat, openThread } from "../../ui/navigation/actions.ts";
import { Page } from "../../ui/navigation/Page.tsx";
import { Button } from "../../ui/primitives/Button.tsx";
import { Dots } from "../../ui/primitives/Dots.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { IconButton } from "../../ui/primitives/IconButton.tsx";
import { Section } from "../../ui/primitives/Section.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";
import { revisit } from "../onboarding/steps.ts";

function wear() {
  router.push("/settings/wear");
}

function look() {
  openThread("look");
}

export function Glasses() {
  const { t } = useTranslation();

  const { settings, demo } = useSettings();
  const { device, glasses, session } = useWearable();
  const paired = device !== "phone";

  const tiles: [SFSymbol, string, string][][] = [
    [
      [
        "waveform",
        t("glasses.wakeWord"),
        !settings.triggers.wakeWord ? t("common.off") : t("common.on"),
      ],
      [
        "circle.circle",
        t("glasses.captureButton"),
        settings.triggers.captureButton ? t("common.on") : t("common.off"),
      ],
    ],
    [
      ["camera", t("glasses.camera"), t("glasses.onRequest")],
      ["mic", t("glasses.mic"), optionLabel(settings.speech.listeningMode)],
    ],
  ];

  const end = (
    <Glass interactive style={[layout.row, { gap: 0 }]}>
      <IconButton plain name="gearshape" label={t("glasses.glassesSettings")} onPress={wear} />

      <IconButton plain name="plus" label={t("glasses.pairGlasses")} onPress={() => revisit(2)} />
    </Glass>
  );

  const footer = (
    <Group style={[layout.row, layout.pad]}>
      {demo && <IconButton name="plus" label={t("glasses.recentLooks")} onPress={look} />}

      <Glass interactive style={layout.grow}>
        <Pressable style={{ padding: 15 }} onPress={newChat}>
          <Text color={colors.sub}>{t("glasses.askAssistant")}</Text>
        </Pressable>
      </Glass>
    </Group>
  );

  return (
    <Page menu end={end} footer={footer} content={{ gap: 17, paddingTop: 10 }}>
      <View style={{ gap: 5 }}>
        <Text kind="title" center style={{ fontSize: 28 }}>
          {glasses.name}
        </Text>

        {paired ? (
          <View style={[layout.row, layout.center]}>
            <Text kind="caption">{t("common.glasses")}</Text>

            <Icon name="battery.75" size={19} />

            <Text kind="caption">{glasses.battery}</Text>
          </View>
        ) : (
          <Button label={t("glasses.connectGlasses")} tone="link" onPress={() => revisit(2)} />
        )}
      </View>

      <Shades width={258} />

      <View style={layout.stack}>
        {tiles.map((row, index) => (
          <View key={index} style={layout.row}>
            {row.map(([icon, title, status]) => (
              <Pressable
                key={title}
                style={[
                  layout.panel,
                  layout.row,
                  layout.grow,
                  { borderRadius: 32, minHeight: 70, padding: 12 },
                ]}
                onPress={() => (index ? wear() : router.push("/settings/triggers"))}
              >
                <Icon name={icon} />

                <View style={layout.grow}>
                  <Text bold style={{ fontSize: 15 }}>
                    {title}
                  </Text>

                  <Text kind="caption">{status}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        ))}

        <View style={[layout.center, { minHeight: 26 }]}>
          <Dots count={3} active={0} />

          <View style={{ position: "absolute", right: 4 }}>
            <Button tone="link" label={t("common.seeAll")} onPress={wear} />
          </View>
        </View>
      </View>

      {demo && (
        <Section
          flat
          title={t("glasses.recentLooks")}
          action={<Button tone="link" label={t("common.seeAll")} onPress={look} />}
        >
          <Pressable
            style={{
              flexDirection: "row",
              gap: 2,
              height: 182,
              borderRadius: 24,
              overflow: "hidden",
            }}
            onPress={look}
          >
            <View style={{ flex: 2 }}>
              <Look />
            </View>

            {[1, 2].map((index) => (
              <View key={index} style={[layout.grow, { gap: 2 }]}>
                <View style={layout.grow}>
                  <Look index={index} />
                </View>

                <View style={layout.grow}>
                  <Look index={index + 2} />
                </View>
              </View>
            ))}
          </Pressable>
        </Section>
      )}

      <Section flat title={t("glasses.session")}>
        <View style={layout.row}>
          <Icon name="circle.fill" size={8} color={paired ? colors.ok : colors.sub} />

          <Text kind="caption" style={layout.grow}>
            {paired
              ? t(session === "started" ? "glasses.sessionOpen" : "glasses.sessionClosed")
              : t("glasses.usingPhone", { context: Platform.OS })}
          </Text>

          <Text kind="caption">“{settings.assistant.wakePhrase}”</Text>
        </View>
      </Section>
    </Page>
  );
}
