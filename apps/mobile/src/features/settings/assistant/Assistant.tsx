import { router } from "expo-router";

import { useTranslation } from "../../../i18n/setup.ts";
import { useField } from "../../../state/preferences.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Field } from "../controls/Field.tsx";
import { Options } from "../controls/Options.tsx";
import { Select } from "../controls/Select.tsx";
import { Toggle } from "../controls/Toggle.tsx";

export function Assistant() {
  const field = useField();
  const { t } = useTranslation();

  return (
    <Page title={t("assistant.assistant")}>
      <Section title={t("assistant.names")}>
        <Field {...field("assistant", "userName")} label={t("assistant.userName")} />
        <Field {...field("assistant", "name")} label={t("assistant.assistantName")} />

        <Field {...field("assistant", "wakePhrase")} label={t("assistant.wakePhrase")} />

        <Field
          {...field("assistant", "heyMetaAppName")}
          label={t("assistant.launchNameInCompanionApp")}
        />
      </Section>

      <Section title={t("assistant.instructions")}>
        <Row
          label={t("assistant.globalInstructions")}
          detail={t("assistant.instructionsDescription")}
          value={t("assistant.edit")}
          onPress={() => router.push("/settings/instructions")}
        />
      </Section>

      <Options
        title={t("assistant.replyStyle")}
        {...field("assistant", "replyStyle")}
        options={[
          ["dispatch-and-report", t("assistant.startAnotherTaskWhileThisOneRuns")],
          ["wait-and-answer", t("assistant.stayInTheConversationUntilItFinishes")],
        ]}
      />

      <Select
        title={t("assistant.spokenLength")}
        {...field("assistant", "spokenLength")}
        options={["short", "medium", "full"]}
      />

      <Toggle
        {...field("assistant", "announceWhenDone")}
        label={t("assistant.announceWhenDone")}
        detail={t("assistant.hearTheResultThroughYourGlasses")}
      />
    </Page>
  );
}
