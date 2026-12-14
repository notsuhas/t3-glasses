import { t } from "../../i18n/setup.ts";
import { useSettings, useField } from "../../state/preferences.ts";
import { useT3 } from "../../state/t3/context.ts";
import { Row } from "../../ui/primitives/Row.tsx";
import { Section } from "../../ui/primitives/Section.tsx";
import { Field } from "../settings/controls/Field.tsx";

export function Project() {
  const { shell } = useT3();
  const { demo, settings, set } = useSettings();
  const field = useField();

  return (
    <Section title={t("onboarding.projectName")}>
      {demo ? (
        <Field {...field("brain", "project")} label={t("onboarding.projectName")} />
      ) : (
        shell.projects.map((project) => (
          <Row
            key={project.id}
            label={project.title}
            selected={
              settings.brain.project === project.id || settings.brain.project === project.title
            }
            onPress={() => set("brain", { project: project.title })}
          />
        ))
      )}
    </Section>
  );
}
