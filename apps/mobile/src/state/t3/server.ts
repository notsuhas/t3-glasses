import { t } from "../../i18n/setup.ts";
import { day } from "../../platform/clock.ts";
import { server } from "../demo/data.ts";
import { useSettings } from "../preferences.ts";
import { useT3 } from "./context.ts";

export function useServer() {
  const {
    settings: { connection },
    demo,
  } = useSettings();

  const { config, status } = useT3();
  const active = connection.servers.find((item) => item.id === connection.activeServerId);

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
    host: config?.environment.label ?? active?.name ?? t("connection.unpaired"),
    address: active?.addresses[0] ?? "",
    version: config?.environment.serverVersion ?? t("options.unknown"),
    connected: status === "connected",
    expires: active?.tokenExpiresAtMs ? day(active.tokenExpiresAtMs) : t("options.unknown"),
    scopes: active?.scopes ?? [],
  };
}
