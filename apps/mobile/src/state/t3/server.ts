import { useShallow } from "zustand/react/shallow";

import { t } from "../../i18n/setup.ts";
import { day } from "../../platform/clock.ts";
import { server } from "../demo/data.ts";
import { useSettings } from "../preferences.ts";
import { useT3 } from "./context.ts";

type TConnection = ReturnType<typeof useSettings.getState>["settings"]["connection"];

function activeServer(connection: TConnection) {
  return connection.servers.find((item) => item.id === connection.activeServerId);
}

const noScopes: string[] = [];

export function useServer() {
  const { config, status } = useT3();

  const [demo, name, address, expiresAt] = useSettings(
    useShallow(({ demo, settings }) => {
      const active = activeServer(settings.connection);

      return [demo, active?.name, active?.addresses[0], active?.tokenExpiresAtMs];
    }),
  );

  const scopes = useSettings(
    useShallow(({ settings }) => activeServer(settings.connection)?.scopes ?? noScopes),
  );

  if (demo)
    return {
      host: server.name,
      address: server.url,
      version: server.version,
      connected: true,
      expires: server.expires,
      scopes: ["orchestration:read", "orchestration:operate"],
    };

  return {
    host: config?.environment.label ?? name ?? t("connection.unpaired"),
    address: address ?? "",
    version: config?.environment.serverVersion ?? t("options.unknown"),
    connected: status === "connected",
    expires: expiresAt ? day(expiresAt) : t("options.unknown"),
    scopes,
  };
}
