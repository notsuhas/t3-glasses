import { useMemo } from "react";

import { useTranslation } from "../../../i18n/setup.ts";
import { useField, useSettings } from "../../../state/preferences.ts";
import { useT3 } from "../../../state/t3/context.ts";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Field } from "../../settings/controls/Field.tsx";
import { Badge } from "../art/Badge.tsx";
import { deriveProjectReady } from "../flow/model.ts";
import { useFlowApi } from "../flow/store.ts";
import { useActions } from "../flow/use-actions.ts";
import { Frame } from "./Frame.tsx";

function choose(title: string) {
  useSettings.getState().set("brain", { project: title });
}

export function Project() {
  const { t } = useTranslation();
  const { advance } = useFlowApi();
  const { shell } = useT3();
  const demo = useSettings((state) => state.demo);
  const project = useSettings((state) => state.settings.brain.project);
  const field = useField();

  const names = useMemo(
    () => shell.projects.flatMap((row) => [row.id, row.title]),
    [shell.projects],
  );

  const ready = deriveProjectReady(demo, names, project);
  const typed = demo || shell.projects.length === 0;

  useActions({ label: t("onboarding.useProject"), disabled: !ready, onPress: advance });

  return (
    <Frame
      art={<Badge icon="folder" status={ready ? "done" : "idle"} />}
      title={t("onboarding.projectHeading")}
      body={t("onboarding.projectBody")}
    >
      <Section title={typed ? undefined : t("onboarding.projectName")}>
        {typed ? (
          <Field {...field("brain", "project")} label={t("onboarding.projectName")} />
        ) : (
          shell.projects.map((row) => (
            <Row
              key={row.id}
              label={row.title}
              selected={project === row.id || project === row.title}
              onPress={() => choose(row.title)}
            />
          ))
        )}
      </Section>
    </Frame>
  );
}
