import { useState } from "react";
import { View } from "react-native";

import { optionLabel, useTranslation } from "../../../i18n/setup.ts";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";
import { Menu } from "../actions/Menu.tsx";
import { Bubble } from "../list/Bubble.tsx";
import type { IThread } from "../model.ts";
import { Disclosure } from "./Disclosure.tsx";

interface ITranscript {
  thread: IThread;
}

export function Transcript(props: ITranscript) {
  const { thread } = props;
  const { t } = useTranslation();
  const [thinking, setThinking] = useState(false);

  return (
    <View style={[layout.stack, { gap: 18 }]}>
      <Bubble message={thread.prompt} attachment={thread.attachment} />

      <Disclosure
        icon="sparkles"
        tint={colors.violet}
        label={t(thinking ? "thread.hideThinking" : "thread.showThinking")}
        open={thinking}
        onToggle={() => setThinking(!thinking)}
      >
        <Text kind="caption">
          {thread.snippet ??
            t("thread.providerWithEffort", {
              provider: optionLabel(thread.provider),
              model: thread.model,
              effort: optionLabel(thread.effort),
            })}
        </Text>
      </Disclosure>

      <Menu text={thread.summary}>
        <Text kind="reply">{thread.summary}</Text>
      </Menu>
    </View>
  );
}
