import { setStringAsync } from "expo-clipboard";
import { router } from "expo-router";
import { Linking, Share, View } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { useSession } from "../../../state/session.ts";
import { Chip } from "../../../ui/primitives/Chip.tsx";
import { IconButton } from "../../../ui/primitives/IconButton.tsx";
import { layout } from "../../../ui/theme/tokens.ts";
import type { IThread } from "../model.ts";

interface IFeedback {
  thread: IThread;
}

export function Feedback(props: IFeedback) {
  const { thread } = props;
  const { id, status, summary } = thread;
  const { t } = useTranslation();

  const address = useSettings((state) => state.address);
  const notify = useSession((state) => state.notify);

  function openServer() {
    void Linking.openURL(address).catch(() => notify(t("thread.couldntOpenT3CheckYourConnection")));
  }

  async function copy() {
    const copied = await setStringAsync(summary).catch(() => false);

    notify(t(copied ? "thread.copied" : "thread.copyFailed"));
  }

  return (
    <View style={[layout.row, { gap: 3, flexWrap: "wrap" }]}>
      {status !== "running" && (
        <>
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
              void copy();
            }}
          />

          <IconButton
            plain
            label={t("thread.share")}
            name="square.and.arrow.up"
            onPress={() => {
              void Share.share({ message: summary });
            }}
          />

          <View style={layout.grow} />
        </>
      )}

      <Chip label={t("thread.openInT3")} icon="arrow.up.right.square" onPress={openServer} />

      {status === "running" && (
        <>
          <View style={layout.grow} />

          <Chip
            tone="danger"
            label={t("thread.cancelRun")}
            onPress={() => router.push({ pathname: "/cancel", params: { id } })}
          />
        </>
      )}
    </View>
  );
}
