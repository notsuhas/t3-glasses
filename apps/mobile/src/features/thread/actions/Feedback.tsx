import { router } from "expo-router";
import { Linking, StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { useTranslation } from "../../../i18n/setup.ts";
import { useSession } from "../../../state/session.ts";
import { useServer } from "../../../state/t3/server.ts";
import { motion } from "../../../ui/motion/tokens.ts";
import { Chip } from "../../../ui/primitives/Chip.tsx";
import { IconButton } from "../../../ui/primitives/IconButton.tsx";
import { layout } from "../../../ui/theme/tokens.ts";
import type { IThread } from "../model.ts";
import { resize } from "../motion.ts";
import { copyText, shareText } from "./share.ts";

interface IFeedback {
  thread: IThread;
}

const appear = FadeIn.duration(motion.SMALL).easing(motion.EASE_OUT);
const leave = FadeOut.duration(motion.EXIT).easing(motion.EASE_OUT);

const styles = StyleSheet.create({
  bar: { ...layout.row, gap: 2, minHeight: 48 },
  group: { ...layout.row, gap: 2 },
});

export function Feedback(props: IFeedback) {
  const { thread } = props;
  const { id, status, summary } = thread;
  const { t } = useTranslation();

  const { address } = useServer();
  const notify = useSession((state) => state.notify);
  const running = status === "running";

  function openServer() {
    void Linking.openURL(address).catch(() => notify(t("thread.couldntOpenT3CheckYourConnection")));
  }

  return (
    <View style={styles.bar}>
      {!running && (
        <Animated.View entering={appear} exiting={leave} style={styles.group}>
          <IconButton
            plain
            label={t("thread.readAloud")}
            name="speaker.wave.2"
            onPress={() => router.push({ pathname: "/voice", params: { id } })}
          />

          <IconButton
            plain
            label={t("thread.copy")}
            name="doc.on.doc"
            onPress={() => {
              void copyText(summary);
            }}
          />

          <IconButton
            plain
            label={t("thread.share")}
            name="square.and.arrow.up"
            onPress={() => shareText(summary)}
          />
        </Animated.View>
      )}

      <View style={layout.grow} />

      <Animated.View layout={resize} style={styles.group}>
        <Chip label={t("thread.openInT3")} icon="arrow.up.right.square" onPress={openServer} />

        {running && (
          <Animated.View entering={appear} exiting={leave}>
            <Chip
              tone="danger"
              label={t("thread.cancelRun")}
              onPress={() => router.push({ pathname: "/cancel", params: { id } })}
            />
          </Animated.View>
        )}
      </Animated.View>
    </View>
  );
}
