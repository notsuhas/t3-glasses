import { hashKey, skipToken, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useMemo, useSyncExternalStore } from "react";

import type { TMessage } from "@repo/t3-client";

import type { TProjection } from "../../../state/streams/thread.ts";
import { useT3 } from "../../../state/t3/context.ts";
import type { IMessageRef } from "../rows.ts";

type TThreadKey = readonly [string, "thread", string];

// One render per ~30 fps frame while text streams in.
const STREAM_FRAME_MS = 33;

export const KeyContext = createContext<TThreadKey>(["", "thread", ""]);

function refs(data: TProjection): IMessageRef[] {
  return data.messages.map((message) => ({ id: message.id, role: message.role }));
}

export function useThreadKey(id: string): TThreadKey {
  const { scope } = useT3();

  return useMemo(() => [scope, "thread", id] as const, [scope, id]);
}

export function useMessageRefs(queryKey: TThreadKey) {
  return useQuery<TProjection, Error, IMessageRef[]>({ queryKey, queryFn: skipToken, select: refs })
    .data;
}

export function useMessage(queryKey: TThreadKey, id: string): TMessage | undefined {
  const client = useQueryClient();
  const hash = hashKey(queryKey);

  const subscribe = useCallback(
    (notify: () => void) => {
      let timer: ReturnType<typeof setTimeout> | undefined;

      const unsubscribe = client.getQueryCache().subscribe((event) => {
        if (event.query.queryHash !== hash || timer) return;

        timer = setTimeout(() => {
          timer = undefined;

          notify();
        }, STREAM_FRAME_MS);
      });

      return () => {
        clearTimeout(timer);

        unsubscribe();
      };
    },
    [client, hash],
  );

  const read = useCallback(
    () => client.getQueryData<TProjection>(queryKey)?.messages.find((message) => message.id === id),
    [client, queryKey, id],
  );

  return useSyncExternalStore(subscribe, read, read);
}
