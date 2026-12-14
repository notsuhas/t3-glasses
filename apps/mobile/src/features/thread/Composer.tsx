import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";

import { useTranslation } from "../../i18n/setup.ts";
import { useSettings } from "../../state/preferences.ts";
import { useAgent } from "../../state/t3/agents.ts";
import { Glass } from "../../ui/glass/Glass.tsx";
import { Group } from "../../ui/glass/Group.tsx";
import { motion } from "../../ui/motion/tokens.ts";
import { Chip } from "../../ui/primitives/Chip.tsx";
import { IconButton } from "../../ui/primitives/IconButton.tsx";
import { layout } from "../../ui/theme/tokens.ts";
import { Field } from "./composer/Field.tsx";
import { Mode } from "./composer/Mode.tsx";
import { Reveal } from "./composer/Reveal.tsx";
import { deriveSend, type TSend } from "./composer/send.ts";
import { Send } from "./composer/Send.tsx";
import { useSubmit } from "./composer/use-submit.ts";
import type { IThread } from "./model.ts";
import { easeOut, type TAnimatedStyle } from "./motion.ts";

interface IComposer {
  thread?: IThread;
  inset?: number;
  onTyping?: (typing: boolean) => void;
  afterSend?: () => void;
}

const styles = StyleSheet.create({
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    paddingHorizontal: 14,
    paddingTop: 12,
    gap: 6,
  },
  attachment: { flexDirection: "row", paddingBottom: 4, paddingLeft: 2 },
  controls: { ...layout.row, gap: 8 },
});

const turn = {
  transitionProperty: "transform",
  transitionDuration: motion.SMALL,
  transitionTimingFunction: easeOut,
} satisfies TAnimatedStyle;

const open = { transform: [{ rotate: "45deg" }] };
const shut = { transform: [{ rotate: "0deg" }] };

function listen() {
  router.push("/voice");
}

export function Composer(props: IComposer) {
  const { thread, inset = 0, onTyping, afterSend } = props;
  const { t } = useTranslation();

  const [draft, setDraft] = useState("");
  const [look, setLook] = useState(false);
  const voice = useSettings((state) => state.settings.triggers.inApp);
  const assistant = useSettings((state) => state.settings.assistant.name);
  const agent = useAgent();
  const { sending, submit } = useSubmit(thread);

  const selection = thread ?? agent;
  const prompt = draft.trim() || (look ? t("thread.lookAtThis") : "");
  const running = thread?.status === "running";
  const state = deriveSend({ draft: !!prompt, sending, running, voice });

  async function send() {
    if (!(await submit(prompt, look))) return;

    setDraft("");

    setLook(false);

    afterSend?.();
  }

  const actions: Record<TSend, () => void> = {
    idle: () => {},
    sending: () => {},
    voice: listen,
    ready: () => void send(),
    stop: () => router.push({ pathname: "/cancel", params: { id: thread?.id } }),
  };

  return (
    <Glass style={[styles.sheet, { paddingBottom: 10 + inset }]}>
      <Reveal open={look}>
        <View style={styles.attachment}>
          <Chip
            label={t("thread.glassesPhoto")}
            accessibilityLabel={t("thread.removeLook")}
            icon="camera"
            onPress={() => setLook(false)}
          />
        </View>
      </Reveal>

      <Field
        value={draft}
        editable={!sending}
        placeholder={t("thread.askAssistant", { assistant })}
        onChangeText={setDraft}
        onFocus={() => onTyping?.(true)}
        onBlur={() => onTyping?.(false)}
      />

      <Group style={styles.controls}>
        <Animated.View style={[turn, look ? open : shut]}>
          <IconButton
            name="plus"
            label={t(look ? "thread.removeLook" : "thread.attachALook")}
            onPress={() => setLook(!look)}
          />
        </Animated.View>

        <Mode
          id={thread?.id}
          provider={selection.provider}
          model={selection.model}
          effort={selection.effort}
        />

        <View style={layout.grow} />

        <IconButton name="mic" label={t("thread.listen")} onPress={listen} />

        <Send state={state} onPress={actions[state]} />
      </Group>
    </Glass>
  );
}
