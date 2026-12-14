import Animated, { FadeIn } from "react-native-reanimated";

import { optionLabel, useTranslation } from "../../../i18n/setup.ts";
import { useThread } from "../../../state/threads.ts";
import { motion } from "../../../ui/motion/tokens.ts";
import { Dispatch } from "../Dispatch.tsx";
import type { TStage } from "./stage.ts";
import { Transcript } from "./Transcript.tsx";
import { useSample } from "./use-sample.ts";
import { useTranscript } from "./use-transcript.ts";

interface IConversation {
  stage: TStage;
  demo: boolean;
  muted: boolean;
  focused: boolean;
  capturing: boolean;
  id?: string | undefined;
  sample?: string | undefined;
  stop: () => void;
}

const reveal = FadeIn.duration(motion.SMALL);

export function Conversation(props: IConversation) {
  const { stage, demo, muted, focused, capturing, id, sample, stop } = props;
  const { t } = useTranslation();
  const thread = useThread(id ?? (demo ? "login" : undefined));
  const reply = sample ?? thread?.summary ?? "";

  const transcript = useTranscript(capturing);

  useSample(focused && stage === "speaking", reply, stop);

  const caption =
    {
      listening: demo ? thread?.prompt : transcript || t("voice.capture"),
      thinking: thread?.prompt,
      speaking: reply || t("voice.sampleUnavailable"),
      dispatched: thread
        ? t("voice.dispatchConfirmation", {
            provider: optionLabel(thread.provider),
            project: thread.project,
          })
        : "",
      stopped: t("voice.readyAgain"),
    }[stage] ?? "";

  return (
    <>
      <Transcript
        key={stage + caption}
        caption={caption}
        reveal={demo && stage === "listening"}
        paused={muted}
      />

      {stage === "dispatched" && thread && (
        <Animated.View entering={reveal}>
          <Dispatch thread={thread} />
        </Animated.View>
      )}
    </>
  );
}
