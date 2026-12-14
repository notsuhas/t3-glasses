import { QueryClient, useQuery } from "@tanstack/react-query";

import type { IThread } from "../features/thread/model.ts";
import { threads } from "./preview/data.ts";

const key = ["threads"];

export const client = new QueryClient();

export function useThreads() {
  return useQuery({
    queryKey: key,
    queryFn: () => threads,
    initialData: threads,
    staleTime: Infinity,
  }).data;
}

export function useThread(id?: string) {
  return useThreads().find((item) => item.id === id);
}

export function saveThread(thread: IThread) {
  client.setQueryData<IThread[]>(key, (items = threads) => [
    thread,
    ...items.filter((item) => item.id !== thread.id),
  ]);
}
