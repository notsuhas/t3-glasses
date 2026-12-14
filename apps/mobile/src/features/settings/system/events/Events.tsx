import { useState } from "react";

import { useTranslation } from "../../../../i18n/setup.ts";
import { useServer } from "../../../../state/t3/server.ts";
import { Choice } from "../../../../ui/controls/Choice.tsx";
import { Page } from "../../../../ui/navigation/Page.tsx";
import { Chip } from "../../../../ui/primitives/Chip.tsx";
import { Icon } from "../../../../ui/primitives/Icon.tsx";
import { Text } from "../../../../ui/primitives/Text.tsx";
import { colors } from "../../../../ui/theme/tokens.ts";
import { Row } from "../../layout/Row.tsx";
import { Section } from "../../layout/Section.tsx";
import { EventRow } from "./EventRow.tsx";
import { useEvents } from "./use-events.ts";

function sourceKey(demo: boolean, connected: boolean) {
  if (demo) return "system.demoEvents";

  return connected ? "system.liveOnHost" : "system.localEvents";
}

export function Events() {
  const { t } = useTranslation();
  const { host } = useServer();
  const [filter, choose] = useState("all");
  const [paused, pause] = useState(false);
  const { rows, demo, persistent, connected, failed } = useEvents(paused);
  const visible = rows.filter((event) => filter === "all" || event.category === filter);

  const source = t(sourceKey(demo, connected), { host });

  return (
    <Page title={t("system.eventStream")}>
      <Section>
        <Row
          label={paused ? t("system.paused") : source}
          leading={<Icon name="circle.fill" size={8} color={paused ? colors.sub : colors.ok} />}
          end={
            <Chip
              label={paused ? t("system.resume") : t("system.pause")}
              onPress={() => pause(!paused)}
            />
          }
        />
      </Section>

      <Choice
        label={t("system.eventType")}
        options={["all", "speech", "t3", "glasses"]}
        value={filter}
        onChange={choose}
      />

      {failed && (
        <Text accessibilityRole="alert" color={colors.red}>
          {t("system.eventStreamFailed")}
        </Text>
      )}

      <Section note={t(demo || !persistent ? "system.eventsExpire" : "system.eventsSaved")}>
        {visible.length ? (
          visible.map(({ key, time, kind, detail }) => (
            <EventRow key={key} time={time} kind={kind} detail={detail} />
          ))
        ) : (
          <Row label={t("system.noEvents")} />
        )}
      </Section>
    </Page>
  );
}
