import { useIsFocused, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeOut, LinearTransition } from "react-native-reanimated";

import { useTranslation } from "../../i18n/setup.ts";
import { useSettings } from "../../state/preferences.ts";
import { Orb } from "../../ui/art/Orb.tsx";
import { Press } from "../../ui/motion/Press.tsx";
import { motion } from "../../ui/motion/tokens.ts";
import { useReduced } from "../../ui/motion/use-reduced.ts";
import { openThread } from "../../ui/navigation/actions.ts";
import { Page } from "../../ui/navigation/Page.tsx";
import { Button } from "../../ui/primitives/Button.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";
import { Halo } from "../voice/Halo.tsx";
import { Stop } from "../voice/Stop.tsx";
import { useSample } from "../voice/turn/use-sample.ts";
import { Empty } from "./Empty.tsx";
import { useResults } from "./use-results.ts";

const enter = FadeIn.duration(motion.SMALL).easing(motion.EASE_OUT);
const exit = FadeOut.duration(motion.EXIT).easing(motion.EASE_OUT);
const move = LinearTransition.duration(motion.SMALL).easing(motion.EASE_OUT);

const styles = StyleSheet.create({
  page: { paddingTop: 32, gap: 28 },
  choice: { borderRadius: 20, padding: 16, backgroundColor: colors.panel },
  number: { minWidth: 36, minHeight: 36, borderRadius: 18, backgroundColor: colors.ice },
});

export function Choose() {
  const { t } = useTranslation();

  const { q, project, period } = useLocalSearchParams<{
    q?: string;
    project?: string;
    period?: string;
  }>();

  const limit = useSettings((state) => state.settings.threads.spokenResults);
  const { items, query, pending, failed, threads } = useResults(q ?? "", project, period ?? "all");
  const choices = items.slice(0, limit);
  const focused = useIsFocused();
  const [speech, setSpeech] = useState("");
  const stop = useCallback(() => setSpeech(""), []);
  const transition = useReduced() ? {} : { layout: move };

  useSample(focused && !!speech, speech, stop);

  function read() {
    setSpeech(
      choices
        .map((item, index) =>
          t("search.spoken", {
            number: index + 1,
            title: item.title,
            project: item.project,
          }),
        )
        .join(" "),
    );
  }

  function select(id: string) {
    stop();
    openThread(id);
  }

  return (
    <Halo>
      <Page
        title={t("search.findAThread")}
        largeTitle={false}
        content={styles.page}
        footer={
          (choices.length > 0 || !!speech) && (
            <View style={layout.center}>
              <Animated.View key={speech ? "stop" : "read"} entering={enter} exiting={exit}>
                {speech ? (
                  <Stop onPress={stop} />
                ) : (
                  <Button
                    tone="soft"
                    icon="speaker.wave.2"
                    label={t("search.read")}
                    onPress={read}
                  />
                )}
              </Animated.View>
            </View>
          )
        }
      >
        <Orb size={126} wave={!!speech} thinking={pending} />

        {!choices.length ? (
          <Empty query={query} hasThreads={threads.length > 0} failed={failed} pending={pending} />
        ) : (
          <>
            <Text kind="transcript" accessibilityRole="header">
              {query ? t(choices.length === 1 ? "search.one" : "search.which") : t("search.recent")}
            </Text>

            <View style={layout.stack}>
              {choices.map((item, index) => (
                <Animated.View key={item.id} entering={enter} exiting={exit} {...transition}>
                  <Press style={[layout.row, styles.choice]} onPress={() => select(item.id)}>
                    <View style={[layout.center, styles.number]}>
                      <Text bold color={colors.blue}>
                        {index + 1}
                      </Text>
                    </View>

                    <View style={layout.grow}>
                      <Text bold numberOfLines={2}>
                        {item.title}
                      </Text>

                      <Text kind="caption" numberOfLines={1}>
                        {item.project} · {item.time}
                      </Text>
                    </View>

                    <Icon name="chevron.right" color={colors.sub} size={16} />
                  </Press>
                </Animated.View>
              ))}
            </View>
          </>
        )}
      </Page>
    </Halo>
  );
}
