import { router } from "expo-router";

import { useTranslation, optionLabel } from "../../../i18n/setup.ts";
import { useAgent } from "../../../state/t3/agents.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Field } from "../controls/Field.tsx";
import { Options } from "../controls/Options.tsx";
import { usePreference } from "../controls/preference.ts";
import { Row } from "../layout/Row.tsx";
import { Section } from "../layout/Section.tsx";
import { Direct } from "./Direct.tsx";

export function Brain() {
  const project = usePreference("brain", "project");
  const answers = usePreference("brain", "answers");
  const { t } = useTranslation();

  const { provider, model, effort } = useAgent();

  return (
    <Page title={t("brain.brain")}>
      <Section title={t("brain.fromT3")}>
        <Row
          label={t("brain.defaultAgent")}
          value={optionLabel(provider)}
          onPress={() => router.push("/picker")}
        />

        <Row
          label={t("brain.model")}
          value={
            effort ? t("picker.modelWithEffort", { model, effort: optionLabel(effort) }) : model
          }
          onPress={() => router.push("/effort")}
        />

        <Field label={t("brain.newThreadProject")} {...project} />
      </Section>

      <Options
        title={t("brain.spokenAnswers")}
        {...answers}
        options={[
          ["t3", t("brain.sendToAThread")],
          ["direct", t("brain.answerWithYourModel")],
        ]}
      >
        {answers.value === "direct" && <Direct />}
      </Options>
    </Page>
  );
}
