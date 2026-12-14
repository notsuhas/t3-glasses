import { useIsFocused, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { View } from "react-native";

import { useTranslation, optionLabel } from "../../i18n/setup.ts";
import { loginResult } from "../../state/preview/data.ts";
import { useThread } from "../../state/threads.ts";
import { Orb } from "../../ui/art/Orb.tsx";
import { Page } from "../../ui/navigation/Page.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors } from "../../ui/theme/tokens.ts";
import { GlassesPill } from "../home/GlassesPill.tsx";
import { Controls } from "./Controls.tsx";
import { Dispatch } from "./Dispatch.tsx";
import { Halo } from "./Halo.tsx";
import { useSample } from "./use-sample.ts";

type TStage = "listening" | "thinking" | "dispatched" | "speaking";

const listenMs = 4200;
const thinkMs = 2800;

export function Voice() {
  const { t } = useTranslation();

  const { id, sample } = useLocalSearchParams<{ id?: string; sample?: string }>();
  const thread = useThread(id ?? "login");

  const focused = useIsFocused();
  const [stage, setStage] = useState<TStage>(id || sample ? "speaking" : "listening");

  const sent = stage === "dispatched";
  const speaking = stage === "speaking";
  const reply = sample ?? thread?.summary ?? loginResult;

  const captions = {
    listening: thread?.prompt.replace(/\.$/, ""),
    thinking: thread?.prompt,
    speaking: reply,
    dispatched: t("voice.providerIsFixingTheLoginTestIn", {
      provider: optionLabel(thread?.provider ?? ""),
    }),
  };

  useSample(focused && speaking, reply);

  useEffect(() => {
    if (!focused || sent || speaking) return;

    const listening = stage === "listening";

    const timer = setTimeout(
      () => setStage(listening ? "thinking" : "dispatched"),
      listening ? listenMs : thinkMs,
    );

    return () => clearTimeout(timer);
  }, [focused, stage, sent, speaking]);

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
