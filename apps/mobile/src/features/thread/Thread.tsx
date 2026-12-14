import { useKeyboardChatComposerInset } from "@legendapp/list/keyboard";
import type { LegendListRef } from "@legendapp/list/react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useMemo, useRef, type ComponentRef } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { optionLabel, useTranslation } from "../../i18n/setup.ts";
import { useSettings } from "../../state/preferences.ts";
import { useT3 } from "../../state/t3/context.ts";
import { useThread } from "../../state/threads.ts";
import { Glass } from "../../ui/glass/Glass.tsx";
import { newChat } from "../../ui/navigation/actions.ts";
import { Header } from "../../ui/navigation/Header.tsx";
import { IconButton } from "../../ui/primitives/IconButton.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";
import { Composer } from "./Composer.tsx";
import { Dock } from "./composer/Dock.tsx";
import { ThreadContext } from "./context.ts";
import { KeyContext, useMessageRefs, useThreadKey } from "./data/store.ts";
import { Stream } from "./data/Stream.tsx";
import { Messages } from "./list/Messages.tsx";
import { ScrollToEnd } from "./list/ScrollToEnd.tsx";
import { deriveRows } from "./rows.ts";
import { Unavailable } from "./states/Unavailable.tsx";

const HEADER = 60;
const COMPOSER_ESTIMATE = 128;

const syncing = new Set(["idle", "connecting", "waiting"]);

const styles = StyleSheet.create({
  top: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    paddingBottom: 14,
    experimental_backgroundImage: `linear-gradient(to bottom, ${colors.paper} 62%, rgba(14,15,18,0))`,
  },
  controls: { ...layout.row, gap: 0 },
});

export function Thread() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { top, bottom } = useSafeAreaInsets();
  const inset = Math.max(bottom, 12);

  const thread = useThread(id);
  const demo = useSettings((state) => state.demo);
  const connection = useT3().status;
  const queryKey = useThreadKey(id);
  const messages = useMessageRefs(queryKey);
  const status = thread?.status ?? "idle";
  const turns = thread?.turns?.length ?? 0;

  const rows = useMemo(
    () => deriveRows({ status, demo, messages, turns }),
    [status, demo, messages, turns],
  );

  const list = useRef<LegendListRef>(null);
  const composer = useRef<ComponentRef<typeof View>>(null);

  const { contentInsetEndAdjustment, onComposerLayout } = useKeyboardChatComposerInset(
    list,
    composer,
    COMPOSER_ESTIMATE + inset,
  );

  const toEnd = useCallback(() => void list.current?.scrollToEnd({ animated: true }), []);

  if (!thread) return <Unavailable waiting={!demo && syncing.has(connection)} />;

  return (
    <ThreadContext value={thread}>
      <KeyContext value={queryKey}>
        <View style={layout.page}>
          {!demo && <Stream id={id} />}

          <Messages
            ref={list}
            rows={rows}
            top={top + HEADER + 8}
            bottom={inset}
            inset={contentInsetEndAdjustment}
            streaming={status === "running"}
          />

          <View style={[styles.top, { paddingTop: top }]} pointerEvents="box-none">
            <Header
              menu
              title={thread.title}
              detail={`${optionLabel(thread.status)} · ${thread.duration}`}
              end={
                <Glass interactive style={styles.controls}>
                  <IconButton
                    plain
                    name="square.and.pencil"
                    label={t("common.newChat")}
                    onPress={newChat}
                  />

                  <IconButton
                    plain
                    name="ellipsis"
                    label={t("thread.actions")}
                    onPress={() => router.push({ pathname: "/actions", params: { id } })}
                  />
                </Glass>
              }
            />
          </View>

          <Dock
            ref={composer}
            inset={inset}
            onLayout={onComposerLayout}
            accessory={<ScrollToEnd list={list} />}
          >
            <Composer thread={thread} inset={inset} afterSend={toEnd} />
          </Dock>
        </View>
      </KeyContext>
    </ThreadContext>
  );
}
