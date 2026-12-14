import { router, useLocalSearchParams } from "expo-router";
import { useRef, type ComponentRef } from "react";
import type { ScrollView } from "react-native";

import { useTranslation, optionLabel } from "../../i18n/setup.ts";
import { useSettings } from "../../state/preferences.ts";
import { useMessages, useThread } from "../../state/threads.ts";
import { Glass } from "../../ui/glass/Glass.tsx";
import { newChat } from "../../ui/navigation/actions.ts";
import { Page } from "../../ui/navigation/Page.tsx";
import { IconButton } from "../../ui/primitives/IconButton.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { layout } from "../../ui/theme/tokens.ts";
import { Card } from "../approvals/Card.tsx";
import { Feedback } from "./actions/Feedback.tsx";
import { Bubble } from "./Bubble.tsx";
import { Composer } from "./Composer.tsx";
import { Result } from "./work/Result.tsx";
import { Transcript } from "./work/Transcript.tsx";

export function Thread() {
  const { t } = useTranslation();

  const { id } = useLocalSearchParams<{ id: string }>();
  const thread = useThread(id);
  const messages = useMessages(id);
  const demo = useSettings((state) => state.demo);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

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
      {demo ? (
        <Transcript thread={thread} />
      ) : (
        messages?.map((message) =>
          message.role === "user" ? (
            <Bubble key={message.id} message={message.text} />
          ) : (
            <Text key={message.id} kind="reply" selectable>
              {message.text}
            </Text>
          ),
        )
      )}
      {approval ? <Card thread={thread} /> : demo && <Result thread={thread} />}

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
