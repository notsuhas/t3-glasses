import { useIsFocused, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { View } from "react-native";

import { useTranslation, optionLabel } from "../../i18n/setup.ts";
import { schedule } from "../../platform/clock.ts";
import { useDevice } from "../../state/native/device.ts";
import { useSettings } from "../../state/preferences.ts";
import { useThread } from "../../state/threads.ts";
import { Orb } from "../../ui/art/Orb.tsx";
import { Page } from "../../ui/navigation/Page.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors } from "../../ui/theme/tokens.ts";
import { GlassesPill } from "../home/GlassesPill.tsx";
import type { IThread } from "../thread/model.ts";
import { Controls } from "./Controls.tsx";
import { Dispatch } from "./Dispatch.tsx";
import { Halo } from "./Halo.tsx";
import { useSample } from "./use-sample.ts";

type TStage = "listening" | "thinking" | "dispatched" | "speaking";

const listenMs = 4200;
const thinkMs = 2800;

function useStage(thread: IThread | undefined, demo: boolean, initial: TStage, sample?: string) {
  const [stage, setStage] = useState(initial);
  const focused = useIsFocused();
  const { t } = useTranslation();
  const sent = stage === "dispatched";
  const speaking = stage === "speaking";
  const reply = sample ?? thread?.summary ?? "";

  const captions = {
    listening: !demo ? t("voice.capture") : thread?.prompt.replace(/\.$/, ""),
    thinking: thread?.prompt,
    speaking: reply,
    dispatched: thread?.title,
  };

  useSample(focused && speaking, reply);

  useEffect(() => {
    if (!demo || !focused || sent || speaking) return;

    const listening = stage === "listening";

    return schedule(
      () => setStage(listening ? "thinking" : "dispatched"),
      listening ? listenMs : thinkMs,
    );
  }, [focused, stage, sent, speaking, demo, setStage]);

  useEffect(() => {
    if (!focused || demo || stage !== "listening") return;

    useDevice.setState({ talking: true });

    return () => useDevice.setState({ talking: false });
  }, [focused, demo, stage]);

  return { stage, setStage, sent, speaking, captions };
}

export function Voice() {
  const { t } = useTranslation();

  const { id, sample } = useLocalSearchParams<{ id?: string; sample?: string }>();
  const demo = useSettings((state) => state.demo);
  const thread = useThread(id ?? (demo ? "login" : undefined));

  const { stage, setStage, sent, speaking, captions } = useStage(
    thread,
    demo,
    id || sample ? "speaking" : "listening",
    sample,
  );

  const footer = <Controls sent={sent} speaking={speaking} listen={() => setStage("listening")} />;

  return (
    <Halo>
      <Page menu end={<GlassesPill />} footer={footer} content={{ paddingTop: 96, gap: 28 }}>
        <View style={{ paddingBottom: 40 }}>
          <Orb
            size={215}
            wave={stage === "listening" || speaking}
            thinking={stage === "thinking"}
          />
        </View>

        <Text kind="transcript">
          {captions[stage]}
          {stage === "listening" && (
            <Text kind="transcript" color={colors.blue}>
              │
            </Text>
          )}
        </Text>

        {sent && thread ? (
          <Dispatch thread={thread} />
        ) : (
          <Text center color={colors.sub}>
            {optionLabel(stage)}
            {stage === "thinking" ? t("voice.value") : ""}
          </Text>
        )}
      </Page>
    </Halo>
  );
}
