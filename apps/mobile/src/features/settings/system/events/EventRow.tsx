import type { TTranslate } from "../../../../i18n/keys.ts";
import { optionLabel, useTranslation } from "../../../../i18n/setup.ts";
import { useSettings } from "../../../../state/preferences.ts";
import { Text } from "../../../../ui/primitives/Text.tsx";
import { Row } from "../../layout/Row.tsx";

interface IEventRow {
  time: string;
  kind: string;
  detail: string;
}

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

export function EventRow(props: IEventRow) {
  const { time, kind, detail } = props;
  const { t } = useTranslation();
  const phrase = useSettings((state) => state.settings.assistant.wakePhrase);
  const label = eventLabels.get(kind);

  return (
    <Row
      label={label ? t(label) : kind}
      detail={detail === "wakePhrase" ? t("system.wakeEvent", { phrase }) : optionLabel(detail)}
      end={<Text kind="caption">{time}</Text>}
    />
  );
}
