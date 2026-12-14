import { router, useLocalSearchParams } from "expo-router";
import { useRef, useState, type ComponentRef } from "react";
import type { ScrollView } from "react-native";
import { Pressable } from "react-native";

import { useTranslation, optionLabel } from "../../i18n/setup.ts";
import { useThread } from "../../state/threads.ts";
import { Glass } from "../../ui/glass/Glass.tsx";
import { newChat } from "../../ui/navigation/actions.ts";
import { Page } from "../../ui/navigation/Page.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { IconButton } from "../../ui/primitives/IconButton.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";
import { Card } from "../approvals/Card.tsx";
import { Feedback } from "./actions/Feedback.tsx";
import { Bubble } from "./Bubble.tsx";
import { Composer } from "./Composer.tsx";
import { Result } from "./work/Result.tsx";

export function Thread() {
  const { t } = useTranslation();

  const { id } = useLocalSearchParams<{ id: string }>();
  const thread = useThread(id);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  const [thinking, setThinking] = useState(false);

  if (!thread)
    return (
      <Page title={t("thread.thread")}>
        <Text>{t("thread.threadUnavailable")}</Text>
      </Page>
    );

  const running = thread.status === "running";
  const approval = thread.status === "needsApproval";

  const controls = (
    <Glass interactive style={[layout.row, { gap: 0 }]}>
      <IconButton plain name="square.and.pencil" label={t("common.newChat")} onPress={newChat} />

      <IconButton
        plain
        name="ellipsis"
        label={t("thread.actions")}
        onPress={() => router.push({ pathname: "/actions", params: { id } })}
      />
    </Glass>
  );

  return (
    <Page
      menu
      title={thread.title}
      detail={optionLabel(thread.status) + " · " + thread.duration}
      end={controls}
      scrollRef={scroll}
      footer={
        <Composer
          thread={thread}
          afterSend={() => requestAnimationFrame(() => scroll.current?.scrollToEnd())}
        />
      }
    >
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

      {approval ? <Card thread={thread} /> : <Result thread={thread} />}

      {!approval && <Feedback thread={thread} />}

      {running && (
        <Text kind="caption">
          {t("thread.speakToSteerProviderWhileItWorks", { provider: optionLabel(thread.provider) })}
        </Text>
      )}

      {thread.turns?.map((turn, index) => (
        <Bubble key={index} message={turn.message} attachment={turn.attachment} />
      ))}
    </Page>
  );
}
