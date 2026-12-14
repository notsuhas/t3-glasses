import { skipToken, useQuery } from "@tanstack/react-query";
import { useDeferredValue } from "react";

import { deriveThreadQuery } from "@repo/core/thread";
import type { IT3Client } from "@repo/t3-client";

import { useSettings } from "../../state/preferences.ts";
import { useT3 } from "../../state/t3/context.ts";
import type { IThread } from "../thread/model.ts";
import { search } from "./results.ts";

async function matches(api: IT3Client, query: string, retry?: string) {
  const rows = await api.searchThreads({ query });

  return rows.length || !retry ? rows : api.searchThreads({ query: retry });
}

export function useResults(threads: IThread[], term: string) {
  const { api, scope } = useT3();
  const { settings, demo } = useSettings();
  const { query, retryQuery } = deriveThreadQuery(useDeferredValue(term), settings.assistant.name);

  const result = useQuery({
    queryKey: [scope, "search", query, retryQuery],
    queryFn: api && query ? () => matches(api, query, retryQuery) : skipToken,
    retry: false,
  });

  return search(threads, query, demo ? undefined : (result.data ?? []));
}
