import { router } from "expo-router";
import { useShallow } from "zustand/react/shallow";

import type { TTranslate } from "../../../../i18n/keys.ts";
import { useTranslation } from "../../../../i18n/setup.ts";
import { useSettings } from "../../../../state/preferences.ts";
import { Row } from "../../layout/Row.tsx";
import { Section } from "../../layout/Section.tsx";
import { RepairRow } from "./RepairRow.tsx";
import { TokenRow } from "./TokenRow.tsx";

function add() {
  router.push("/settings/add");
}

function selectServer(id: string) {
  const { settings, update, demo } = useSettings.getState();

  if (!demo && settings.connection.activeServerId === id) return;

  update({
    demo: false,
    settings: { ...settings, connection: { ...settings.connection, activeServerId: id } },
  });
}

function emptyNote(t: TTranslate, count: number, demo: boolean) {
  return count === 0 && !demo ? t("connection.noSavedServers") : undefined;
}

function useServers() {
  const ids = useSettings(
    useShallow(({ settings }) => settings.connection.servers.map((server) => server.id)),
  );

  const names = useSettings(
    useShallow(({ settings }) => settings.connection.servers.map((server) => server.name)),
  );

  const addresses = useSettings(
    useShallow(({ settings }) => settings.connection.servers.map((server) => server.addresses[0])),
  );

  return { ids, names, addresses };
}

export function ServerList() {
  const { t } = useTranslation();
  const demo = useSettings((state) => state.demo);
  const activeId = useSettings((state) => state.settings.connection.activeServerId);
  const { ids, names, addresses } = useServers();

  return (
    <Section title={t("connection.t3Servers")} note={emptyNote(t, ids.length, demo)}>
      {ids.map((id, index) => {
        const name = names[index] ?? t("options.unknown");
        const address = addresses[index];

        return (
          <Row
            key={id}
            label={name}
            detail={name === address ? undefined : address}
            selected={!demo && id === activeId}
            onPress={() => selectServer(id)}
          />
        );
      })}
      <Row
        label={t("connection.addServer")}
        icon="plus"
        detail={t("connection.scanAQRCodePasteALink")}
        onPress={add}
      />
      <TokenRow />
      <RepairRow add={add} />
    </Section>
  );
}
