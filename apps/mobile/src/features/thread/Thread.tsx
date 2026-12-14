import { useKeyboardChatComposerInset } from "@legendapp/list/keyboard";
import type { LegendListRef } from "@legendapp/list/react-native";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useMemo, useRef, type ComponentRef } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useSettings } from "../../state/preferences.ts";
import { useT3 } from "../../state/t3/context.ts";
import { useThread } from "../../state/threads.ts";
import { layout } from "../../ui/theme/tokens.ts";
import { Composer } from "./Composer.tsx";
import { Dock } from "./composer/Dock.tsx";
import { ThreadContext } from "./context.ts";
import { KeyContext, useMessageRefs, useThreadKey } from "./data/store.ts";
import { Stream } from "./data/Stream.tsx";
import { Messages } from "./list/Messages.tsx";
import { ScrollToEnd } from "./list/ScrollToEnd.tsx";
import type { IThread } from "./model.ts";
import { deriveRows } from "./rows.ts";
import { Unavailable } from "./states/Unavailable.tsx";
import { TopBar } from "./TopBar.tsx";

const HEADER = 60;
const COMPOSER_ESTIMATE = 128;

const syncing = new Set(["idle", "connecting", "waiting"]);

function useRows(id: string, thread: IThread | undefined, demo: boolean) {
  const queryKey = useThreadKey(id);
  const messages = useMessageRefs(queryKey);
  const status = thread?.status ?? "idle";
  const turns = thread?.turns?.length ?? 0;

  const rows = useMemo(
    () => deriveRows({ status, demo, messages, turns }),
    [status, demo, messages, turns],
  );

  return { queryKey, rows, streaming: status === "running" };
}

export function Thread() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { top, bottom } = useSafeAreaInsets();
  const inset = Math.max(bottom, 12);

  const thread = useThread(id);
  const demo = useSettings((state) => state.demo);
  const connection = useT3().status;
  const { queryKey, rows, streaming } = useRows(id, thread, demo);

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
            streaming={streaming}
          />

          <TopBar thread={thread} top={top} />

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
