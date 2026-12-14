import { router } from "expo-router";
import type { SFSymbol } from "expo-symbols";
import { Pressable, View } from "react-native";
import Animated, { LinearTransition } from "react-native-reanimated";
import { useShallow } from "zustand/react/shallow";

import { useTranslation, optionLabel } from "../../i18n/setup.ts";
import { register, useDevice } from "../../state/native/device.ts";
import { useSettings } from "../../state/preferences.ts";
import { Look } from "../../ui/art/Look.tsx";
import { Glass } from "../../ui/glass/Glass.tsx";
import { haptics } from "../../ui/motion/haptics.ts";
import { Press } from "../../ui/motion/Press.tsx";
import { motion } from "../../ui/motion/tokens.ts";
import { useReduced } from "../../ui/motion/use-reduced.ts";
import { newChat, openThread } from "../../ui/navigation/actions.ts";
import { Page } from "../../ui/navigation/Page.tsx";
import { Button } from "../../ui/primitives/Button.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { IconButton } from "../../ui/primitives/IconButton.tsx";
import { Section } from "../../ui/primitives/Section.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";
import { revisit } from "../onboarding/steps.ts";
import { DeviceHero } from "./DeviceHero.tsx";
import { DeviceSession } from "./DeviceSession.tsx";

function wear() {
  router.push("/settings/wear");
}

function triggers() {
  router.push("/settings/triggers");
}

function look() {
  openThread("look");
}

function setup() {
  revisit(2);
}

function pair() {
  haptics.sheetCommit();

  if (useDevice.getState().registration === "available") register();
  else setup();
}

const settle = LinearTransition.duration(motion.SMALL).easing(motion.EASE_OUT);

export function Glasses() {
  const { t } = useTranslation();
  const reduced = useReduced();

  const { demo, wakeWord, capture, mic, assistant } = useSettings(
    useShallow((state) => ({
      demo: state.demo,
      wakeWord: state.settings.triggers.wakeWord,
      capture: state.settings.triggers.captureButton,
      mic: state.settings.speech.listeningMode,
      assistant: state.settings.assistant.name,
    })),
  );

  const tiles: [SFSymbol, string, string, () => void][][] = [
    [
      ["waveform", t("glasses.wakeWord"), t(wakeWord ? "common.on" : "common.off"), triggers],
      [
        "circle.circle",
        t("glasses.captureButton"),
        t(capture ? "common.on" : "common.off"),
        triggers,
      ],
    ],
    [
      ["camera", t("glasses.camera"), t("glasses.onRequest"), wear],
      ["mic", t("glasses.mic"), optionLabel(mic), wear],
    ],
  ];

  const end = (
    <Glass interactive style={[layout.row, { gap: 0 }]}>
      <IconButton plain name="gearshape" label={t("glasses.glassesSettings")} onPress={wear} />

      <IconButton plain name="plus" label={t("glasses.pairGlasses")} onPress={setup} />
    </Glass>
  );

  const ask = t("glasses.askAssistant", { assistant });

  const footer = (
    <View style={layout.pad}>
      <Glass interactive>
        <Pressable
          accessibilityRole="button"
          style={[layout.row, { padding: 14 }]}
          onPress={newChat}
        >
          <Icon name="waveform" color={colors.blue} size={19} />

          <Text color={colors.sub}>{ask}</Text>
        </Pressable>
      </Glass>
    </View>
  );

  return (
    <Page
      title={t("common.glasses")}
      end={end}
      footer={footer}
      content={{ gap: 24, paddingTop: 14 }}
    >
      <DeviceHero pair={pair} settings={wear} />

      <Animated.View style={{ gap: 24 }} {...(reduced ? {} : { layout: settle })}>
        <Section
          flat
          title={t("glasses.glassesSettings")}
          action={<Button tone="link" label={t("common.seeAll")} onPress={wear} />}
        >
          <View style={{ gap: 9 }}>
            {tiles.map((row, index) => (
              <View key={index} style={{ flexDirection: "row", gap: 9 }}>
                {row.map(([icon, title, status, action]) => (
                  <Press
                    key={title}
                    onPress={action}
                    style={[
                      layout.grow,
                      { backgroundColor: colors.panel, borderRadius: 22, padding: 14, gap: 8 },
                    ]}
                  >
                    <Icon name={icon} color={colors.blue} size={22} />

                    <View style={{ gap: 2 }}>
                      <Text bold>{title}</Text>

                      <Text kind="caption">{status}</Text>
                    </View>
                  </Press>
                ))}
              </View>
            ))}
          </View>
        </Section>

        {demo && (
          <Section
            flat
            title={t("glasses.recentLooks")}
            action={<Button tone="link" label={t("common.seeAll")} onPress={look} />}
          >
            <Press
              accessibilityLabel={t("glasses.recentLooks")}
              style={{
                flexDirection: "row",
                gap: 3,
                aspectRatio: 2.25,
                borderRadius: 22,
                overflow: "hidden",
              }}
              onPress={look}
            >
              <View style={{ flex: 1.65 }}>
                <Look />
              </View>

              {[1, 2].map((index) => (
                <View key={index} style={[layout.grow, { gap: 3 }]}>
                  <View style={layout.grow}>
                    <Look index={index} />
                  </View>

                  <View style={layout.grow}>
                    <Look index={index + 2} />
                  </View>
                </View>
              ))}
            </Press>
          </Section>
        )}

        <DeviceSession />
      </Animated.View>
    </Page>
  );
}
