import { router } from "expo-router";

import { t } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { useT3 } from "../../../state/t3/context.ts";
import { useServer } from "../../../state/t3/server.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { revisit, steps } from "../../onboarding/steps.ts";
import { Server } from "./Server.tsx";

function add() {
  router.push("/settings/add");
}

export function Connection() {
  const { settings, update, demo } = useSettings();
  const { refresh } = useT3();
  const { connection } = settings;
  const { expires } = useServer();

  return (
    <Page title={t("connection.connection")}>
      <Server />
      <Section title={t("connection.t3Servers")}>
        {connection.servers.map((server) => (
          <Row
            key={server.id}
            label={server.name}
            selected={!demo && server.id === connection.activeServerId}
            onPress={() =>
              update({
                demo: false,
                settings: { ...settings, connection: { ...connection, activeServerId: server.id } },
              })
            }
          />
        ))}
        <Row
          label={t("connection.addServer")}
          icon="plus"
          detail={t("connection.scanAQRCodePasteALink")}
          onPress={add}
        />
        <Row
          label={t("connection.tokenPermissions")}
          icon="shield"
          detail={t("connection.expiresExpires", { expires })}
          onPress={() => router.push("/settings/token")}
        />
        <Row label={t("common.rePair")} icon="arrow.clockwise" onPress={add} />
      </Section>
      {!demo && <Button label={t("connection.testConnection")} tone="soft" onPress={refresh} />}
      <Section title={t("connection.repeatSetup")}>
        {steps.map((label, index) => (
          <Row key={label} label={label} onPress={() => revisit(index)} />
        ))}
      </Section>
    </Page>
  );
}
