import { useState } from "react";
import { Pressable } from "react-native";

import { optionLabel, t } from "../../../i18n/setup.ts";
import { Icon } from "../../../ui/primitives/Icon.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { layout, colors } from "../../../ui/theme/tokens.ts";
import { Bubble } from "../Bubble.tsx";
import type { IThread } from "../model.ts";

interface ITranscript {
  thread: IThread;
}

export function Transcript(props: ITranscript) {
  const { thread } = props;
  const [thinking, setThinking] = useState(false);

  return (
    <>
      <Bubble message={thread.prompt} attachment={thread.attachment} />

      <Pressable style={layout.row} onPress={() => setThinking(!thinking)}>
        <Icon name="sparkles" size={19} color={colors.violet} />

        <Text kind="caption">{t(thinking ? "thread.hideThinking" : "thread.showThinking")}</Text>

        <Icon name={thinking ? "chevron.down" : "chevron.right"} size={14} color={colors.sub} />
      </Pressable>

      {thinking && (
        <Text kind="caption">
          {thread.snippet ??
            t("thread.providerWithEffort", {
              provider: optionLabel(thread.provider),
              model: thread.model,
              effort: optionLabel(thread.effort),
            })}
        </Text>
      )}

      <Text kind="reply" selectable>
        {thread.summary}
      </Text>
    </>
  );
}
