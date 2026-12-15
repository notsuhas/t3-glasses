import { QueryClient, QueryClientProvider, skipToken, useQuery } from "@tanstack/react-query";
import { getItemAsync } from "expo-secure-store";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { useShallow } from "zustand/react/shallow";

import { AppError } from "@repo/core/errors";
import type { IT3Client, TConnectionState } from "@repo/t3-client";

import { connectT3Voice } from "../../adapters.ts";
import { connect } from "../../platform/transport.ts";
import { useSettings } from "../preferences.ts";
import { useSession } from "../session.ts";
import { notifyError, onUpdate } from "../streams/announce.ts";
import { ApprovalTimeouts } from "../streams/ApprovalTimeouts.tsx";
import { empty, type IShell, reduceShell } from "../streams/shell.ts";
import { Context } from "./context.ts";
import { tokenKey } from "./pair.ts";
import { applyPending } from "./switch.ts";

interface IProvider {
  children: ReactNode;
}

const cache = new QueryClient();

export function Provider(props: IProvider) {
  const { children } = props;

  const [id, address] = useSettings(
    useShallow(({ demo, settings }) => {
      if (demo) return [undefined, undefined];

      const { connection } = settings;
      const active = connection.servers.find((item) => item.id === connection.activeServerId);

      return [active?.id, active?.addresses[0]];
    }),
  );

  const [generation, restart] = useState(0);
  const session = useMemo(() => ({ id, address, generation }), [id, address, generation]);
  const scope = JSON.stringify([id, generation]);
  const shellKey = useMemo(() => [scope, "shell"], [scope]);

  const [live, setLive] = useState<{
    session: typeof session;
    api?: IT3Client;
    status: TConnectionState["kind"];
  }>();

  const api = live?.session === session ? live.api : undefined;
  const status = live?.session === session ? live.status : "idle";

  const shell = useQuery<IShell>(
    { queryKey: shellKey, queryFn: skipToken, initialData: empty },
    cache,
  ).data;

  const { data: config } = useQuery(
    { queryKey: [scope, "config"], queryFn: api ? api.getConfig : skipToken, retry: false },
    cache,
  );

  useEffect(() => {
    useSession.getState().setAccess(null);

    if (!id || !address) return;

    let disposed = false;
    let client: IT3Client | undefined;
    let unsubscribe: (() => void) | undefined;
    let disconnectVoice: (() => void) | undefined;

    async function open(serverId: string, url: string) {
      const token = await getItemAsync(tokenKey(serverId));

      if (disposed) return;
      if (!token) throw new AppError("t3_unauthorized", "Missing token");

      client = connect(url, token, (state) => {
        if (!disposed && client) setLive({ api: client, session, status: state.kind });
      });

      setLive({ api: client, session, status: "connecting" });
      disconnectVoice = connectT3Voice(url, token);

      const subscription = client.subscribeShell({
        onItem: (item) => {
          if (disposed) return;

          const before = cache.getQueryData<IShell>(shellKey) ?? empty;
          const next = reduceShell(before, item);

          cache.setQueryData(shellKey, next);
          onUpdate(before, item);

          if (
            client &&
            item.kind === "thread.updated" &&
            !item.thread.activeRunId &&
            item.location === "active"
          )
            applyPending(client, item.thread.id);
        },
        onError: () => {
          if (!disposed) notifyError();
        },
      });

      unsubscribe = subscription.close;
    }

    void open(id, address).catch(() => {
      if (!disposed) setLive({ session, status: "failed" });
    });

    return () => {
      disposed = true;
      unsubscribe?.();
      disconnectVoice?.();
      client?.close();
      cache.removeQueries({ queryKey: [scope] });
    };
  }, [id, address, session, scope, shellKey]);

  const context = useMemo(
    () => ({
      api,
      config,
      status,
      scope,
      shell: shell ?? empty,
      refresh: () => restart((n) => n + 1),
    }),
    [api, config, status, scope, shell],
  );

  return (
    <QueryClientProvider client={cache}>
      <Context.Provider value={context}>
        {api && status === "connected" && (
          <ApprovalTimeouts api={api} threads={shell?.threads ?? []} />
        )}
        {children}
      </Context.Provider>
    </QueryClientProvider>
  );
}
