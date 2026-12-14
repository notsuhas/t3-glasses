import { skipToken, useQuery } from "@tanstack/react-query";
import { useDeferredValue, useMemo } from "react";

import { deriveThreadQuery } from "@repo/core/thread";
import type { IT3Client, TSearchMatch } from "@repo/t3-client";

import { now } from "../../platform/clock.ts";
import { useSettings } from "../../state/preferences.ts";
import { useT3 } from "../../state/t3/context.ts";
import { useThreads } from "../../state/threads.ts";
import { filterThreads, search } from "./results.ts";

const empty: TSearchMatch[] = [];

async function matches(api: IT3Client, query: string, retry?: string) {
  const rows = await api.searchThreads({ query });

  return rows.length || !retry ? rows : api.searchThreads({ query: retry });
}

function useSearchProject(project: string | undefined) {
  const { shell } = useT3();

  const home = useSettings((state) =>
    state.settings.threads.searchScope === "home-project"
      ? state.settings.brain.project
      : "allProjects",
  );

  return useMemo(() => {
    if (project !== undefined) return project;
    if (home === "allProjects") return home;

    return shell.projects.find((item) => item.id === home)?.title ?? home;
  }, [project, home, shell.projects]);
}

function useRemoteMatches(query: string, retryQuery: string | undefined) {
  const { api, scope } = useT3();
  const demo = useSettings((state) => state.demo);

  const result = useQuery({
    queryKey: [scope, "search", query, retryQuery],
    queryFn: api && query && !demo ? () => matches(api, query, retryQuery) : skipToken,
    retry: false,
  });

  const remote = demo || !api || result.isError ? undefined : (result.data ?? empty);

  return { remote, pending: result.isLoading, failed: result.isError };
}

export function useResults(term: string, project: string | undefined, period: string) {
  const threads = useThreads();
  const name = useSettings((state) => state.settings.assistant.name);
  const selected = useSearchProject(project);
  const deferred = useDeferredValue(term.trim());

  const { query, retryQuery } = useMemo(() => deriveThreadQuery(deferred, name), [deferred, name]);
  const { remote, pending, failed } = useRemoteMatches(query, retryQuery);

  const filtered = useMemo(
    () => filterThreads(threads, selected, period, now()),
    [threads, selected, period],
  );

  const items = useMemo(() => search(filtered, query, remote), [filtered, query, remote]);

  return { threads, selected, query, items, pending, failed };
}
