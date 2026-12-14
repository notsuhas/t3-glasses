import { router } from "expo-router";
import { useShallow } from "zustand/react/shallow";

import { useTranslation } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { useServer } from "../../../state/t3/server.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { revisit, steps } from "../../onboarding/steps.ts";
import { Row } from "../layout/Row.tsx";
import { Section } from "../layout/Section.tsx";
import { ConnectionCheck } from "./check/ConnectionCheck.tsx";
import { Server } from "./Server.tsx";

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

export function Connection() {
  const { t } = useTranslation();
  const demo = useSettings((state) => state.demo);
  const activeId = useSettings((state) => state.settings.connection.activeServerId);

  const ids = useSettings(
    useShallow(({ settings }) => settings.connection.servers.map((server) => server.id)),
  );

  const names = useSettings(
    useShallow(({ settings }) => settings.connection.servers.map((server) => server.name)),
  );

  const addresses = useSettings(
    useShallow(({ settings }) => settings.connection.servers.map((server) => server.addresses[0])),
  );

  const { expires } = useServer();

  return (
    <Page title={t("connection.connection")}>
      <Server />

      <Section
        title={t("connection.t3Servers")}
        note={ids.length === 0 ? t("connection.noSavedServers") : undefined}
      >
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
        {(demo || activeId) && (
          <Row
            label={t("connection.tokenPermissions")}
            icon="shield"
            detail={t("connection.expiresExpires", { expires })}
            onPress={() => router.push("/settings/token")}
          />
        )}
        {!demo && activeId && (
          <Row label={t("common.rePair")} icon="arrow.clockwise" onPress={add} />
        )}
      </Section>

      {!demo && activeId && <ConnectionCheck key={activeId} />}

      <Section title={t("connection.repeatSetup")}>
        {steps.map((label, index) => (
          <Row key={label} label={label} onPress={() => revisit(index)} />
        ))}
      </Section>
    </Page>
  );
}
