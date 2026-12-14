import { router } from "expo-router";
import { useState } from "react";
import { TextInput, View } from "react-native";

import { useTranslation } from "../../i18n/setup.ts";
import { localTime, now } from "../../platform/clock.ts";
import { initialReply } from "../../state/demo/data.ts";
import { useSettings } from "../../state/preferences.ts";
import { notifyError } from "../../state/streams/announce.ts";
import { useAgent } from "../../state/t3/agents.ts";
import { useDispatch } from "../../state/t3/dispatch.ts";
import { saveThread } from "../../state/threads.ts";
import { Glass } from "../../ui/glass/Glass.tsx";
import { Group } from "../../ui/glass/Group.tsx";
import { openThread } from "../../ui/navigation/actions.ts";
import { Chip } from "../../ui/primitives/Chip.tsx";
import { IconButton } from "../../ui/primitives/IconButton.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";
import { Mode } from "./Mode.tsx";
import type { IThread } from "./model.ts";

interface IComposer {
  thread?: IThread;
  onTyping?: (typing: boolean) => void;
  afterSend?: () => void;
}

function listen() {
  router.push("/voice");
}

export function Composer(props: IComposer) {
  const { t } = useTranslation();

  const { thread, onTyping, afterSend } = props;
  const [draft, setDraft] = useState("");

  const [look, setLook] = useState(false);

  const agent = useAgent();
  const settings = useSettings((state) => state.settings);
  const prompt = draft.trim() || (look ? t("thread.lookAtThis") : "");
  const voice = settings.triggers.inApp;

  const demo = useSettings((state) => state.demo);
  const dispatch = useDispatch();
  const [sending, wait] = useState(false);

  function simulate() {
    if (thread) {
      saveThread({
        ...thread,
        turns: [...(thread.turns ?? []), { message: prompt, attachment: look }],
        status: thread.status === "needsApproval" ? thread.status : "running",
      });
    } else {
      const id = String(now());

      saveThread({
        ...agent,
        id,
        prompt,
        title: prompt.slice(0, 48),
        project: settings.brain.project,
        duration: t("thread.justNow"),
        group: "today",
        time: localTime(),
        status: "running",
        attachment: look,
        summary: initialReply,
      });

      openThread(id);
    }
  }

  const currentId = thread?.id;

  async function send() {
    if (sending) return;

    if (!prompt) {
      listen();

      return;
    }

    if (!demo) {
      wait(true);

      try {
        const id = await dispatch(prompt, look, currentId);

        if (!id) return;
        if (id !== currentId) openThread(id);
      } catch {
        notifyError();

        return;
      } finally {
        wait(false);
      }
    } else simulate();

    setLook(false);

    setDraft("");

    afterSend?.();
  }

  return (
    <Glass
      style={{
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: 0,
        paddingHorizontal: 18,
        paddingTop: 12,
        paddingBottom: 10,
        gap: 8,
      }}
    >
      {look && (
        <View style={layout.row}>
          <Chip label={t("thread.glassesPhoto")} icon="camera" onPress={() => setLook(false)} />
        </View>
      )}

      <TextInput
        editable={!sending}
        value={draft}
        onChangeText={setDraft}
        onFocus={() => onTyping?.(true)}
        onBlur={() => onTyping?.(false)}
        placeholder={t("thread.askAssistant", {
          assistant: settings.assistant.name,
        })}
        placeholderTextColor={colors.sub}
        style={[layout.input, { fontSize: 18, maxHeight: 100 }]}
        multiline
      />

      <Group style={[layout.row, { gap: 8 }]}>
        <IconButton name="plus" label={t("thread.attachALook")} onPress={() => setLook(!look)} />

        <View style={layout.grow} />

        <Mode thread={thread} />

        <IconButton name="mic" label={t("thread.listen")} onPress={listen} />

        {(voice || !!prompt) && (
          <IconButton
            tint={colors.active}
            name={prompt ? "arrow.up" : "waveform"}
            label={prompt ? t("thread.send") : t("thread.startVoice")}
            onPress={() => {
              void send();
            }}
          />
        )}
      </Group>
    </Glass>
  );
}
