import { useState } from "react";

import type { TTranslate } from "../../../i18n/keys.ts";
import { optionLabel, useTranslation } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { useServer } from "../../../state/t3/server.ts";
import { Choice } from "../../../ui/controls/Choice.tsx";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Chip } from "../../../ui/primitives/Chip.tsx";
import { Icon } from "../../../ui/primitives/Icon.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors } from "../../../ui/theme/tokens.ts";
import { Row } from "../layout/Row.tsx";
import { Section } from "../layout/Section.tsx";
import { useEvents } from "./use-events.ts";

const eventLabels = new Map<string, Parameters<TTranslate>[0]>([
  ["session", "system.eventGlassesSession"],
  ["registration", "system.eventGlassesRegistration"],
  ["captureStarted", "system.eventCaptureStarted"],
  ["captureStopped", "system.eventCaptureStopped"],
  ["snapshot", "system.eventSnapshot"],
  ["synchronized", "system.eventSynchronized"],
  ["thread.updated", "system.eventThreadUpdated"],
  ["thread.removed", "system.eventThreadRemoved"],
  ["project.updated", "system.eventProjectUpdated"],
  ["project.removed", "system.eventProjectRemoved"],
]);

export function Events() {
  const { t } = useTranslation();
  const phrase = useSettings((state) => state.settings.assistant.wakePhrase);
  const { host } = useServer();
  const [filter, choose] = useState("all");
  const [paused, pause] = useState(false);
  const { rows, demo, persistent, connected, failed } = useEvents(paused);
  const visible = rows.filter((event) => filter === "all" || event.category === filter);

  const source = demo
    ? t("system.demoEvents")
    : connected
      ? t("system.liveOnHost", { host })
      : t("system.localEvents");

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
          visible.map(({ key, time, kind, detail }) => {
            const label = eventLabels.get(kind);

            return (
              <Row
                key={key}
                label={label ? t(label) : kind}
                detail={
                  detail === "wakePhrase" ? t("system.wakeEvent", { phrase }) : optionLabel(detail)
                }
                end={<Text kind="caption">{time}</Text>}
              />
            );
          })
        ) : (
          <Row label={t("system.noEvents")} />
        )}
      </Section>
    </Page>
  );
}
