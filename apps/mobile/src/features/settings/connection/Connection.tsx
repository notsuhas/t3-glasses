import { useTranslation } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { revisit, steps } from "../../onboarding/steps.ts";
import { Row } from "../layout/Row.tsx";
import { Section } from "../layout/Section.tsx";
import { ConnectionCheck } from "./check/ConnectionCheck.tsx";
import { Server } from "./Server.tsx";
import { ServerList } from "./servers/ServerList.tsx";

export function Connection() {
  const { t } = useTranslation();

  const activeId = useSettings(({ demo, settings }) =>
    demo ? null : settings.connection.activeServerId,
  );

  return (
    <Page title={t("connection.connection")}>
      <Server />

      <ServerList />

      {activeId && <ConnectionCheck key={activeId} />}

      <Section title={t("connection.repeatSetup")}>
        {steps.map((label, index) => (
          <Row key={label} label={label} onPress={() => revisit(index)} />
        ))}
      </Section>
    </Page>
  );
}
