import { QueryClient, skipToken, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";

import type { IThread } from "../features/thread/model.ts";
import { threads } from "./demo/data.ts";
import { useSettings } from "./preferences.ts";
import { notifyError } from "./streams/announce.ts";
import { threadRows } from "./streams/rows.ts";
import { reduceThread, type TProjection } from "./streams/thread.ts";
import { useT3 } from "./t3/context.ts";

const key = ["demo-threads"];

export const client = new QueryClient();

export function useThreads() {
  const demo = useSettings((state) => state.demo);
  const { shell } = useT3();

  const sample = useQuery(
    {
      queryKey: key,
      queryFn: skipToken,
      initialData: threads,
      subscribed: demo,
    },
    client,
  ).data;

  return useMemo(() => (demo ? (sample ?? threads) : threadRows(shell)), [demo, shell, sample]);
}

export function useThread(id?: string) {
  const items = useThreads();

  return useMemo(() => items.find((item) => item.id === id), [items, id]);
}

export function useMessages(id: string) {
  const { api, scope } = useT3();
  const cache = useQueryClient();
  const queryKey = useMemo(() => [scope, "thread", id], [scope, id]);
  const { data } = useQuery<TProjection>({ queryKey, queryFn: skipToken });

  useEffect(() => {
    if (!api || !id) return;

    const stream = api.subscribeThread(id, {
      onItem: (item) =>
        cache.setQueryData<TProjection>(queryKey, (previous) => reduceThread(previous, item)),
      onError: notifyError,
    });

    return () => stream.close();
  }, [api, cache, id, queryKey]);

  return data?.messages;
}

export function saveThread(thread: IThread) {
  if (!useSettings.getState().demo) return;

  client.setQueryData<IThread[]>(key, (items = threads) => [
    thread,
    ...items.filter((item) => item.id !== thread.id),
  ]);
}
