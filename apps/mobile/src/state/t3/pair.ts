import { randomUUID } from "expo-crypto";
import { deleteItemAsync, setItemAsync } from "expo-secure-store";

import { BRAND } from "@repo/core/brand";
import { AppError } from "@repo/core/errors";
import { exchangePairingCredential, parsePairingUrl } from "@repo/t3-client";

import { now } from "../../platform/clock.ts";
import { request } from "../../platform/transport.ts";
import { useSettings } from "../preferences.ts";

const second = 1000;

export function tokenKey(id: string) {
  return "t3." + id;
}

export async function pair(link: string) {
  const target = parsePairingUrl(link);

  if (target.baseUrl.includes("@")) throw new AppError("t3_unauthorized", "Invalid host");

  const session = await exchangePairingCredential({
    ...target,
    fetch: request,
    clientLabel: BRAND.name,
  });

  const id = randomUUID();

  await setItemAsync(tokenKey(id), session.token);

  const { settings, update } = useSettings.getState();
  const { connection } = settings;
  const old = connection.servers.find((server) => server.addresses.includes(session.baseUrl));

  const server = {
    id,
    name: session.baseUrl,
    addresses: [session.baseUrl],
    scopes: session.scope.split(/\s+/u).filter(Boolean),
    tokenExpiresAtMs: now() + Math.floor(session.expiresInSeconds * second),
  };

  const servers = [server, ...connection.servers.filter((item) => item !== old)];

  if (
    !update({
      demo: false,
      settings: { ...settings, connection: { ...connection, servers, activeServerId: id } },
    })
  ) {
    await deleteItemAsync(tokenKey(id));

    throw new AppError("settings_invalid", "Invalid server settings");
  }

  if (old) await deleteItemAsync(tokenKey(old.id));
}
