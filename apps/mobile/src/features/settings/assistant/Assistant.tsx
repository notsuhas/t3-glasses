import { router } from "expo-router";

import { useTranslation } from "../../../i18n/setup.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Field } from "../controls/Field.tsx";
import { Options } from "../controls/Options.tsx";
import { Select } from "../controls/Select.tsx";
import { Toggle } from "../controls/Toggle.tsx";

export function Assistant() {
  const { t } = useTranslation();

  return (
    <Page title={t("assistant.assistant")}>
      <Section title={t("assistant.names")}>
        <Field
          name="assistant"
          label={t("assistant.assistantName")}
          initial={t("common.appName")}
        />

        <Field name="phrase" label={t("assistant.wakePhrase")} initial={t("common.wakePhrase")} />

        <Field
          name="launch"
          label={t("assistant.launchNameInCompanionApp")}
          initial={t("common.appName")}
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
        name="reply"
        options={[
          ["dispatchReportBack", t("assistant.startAnotherTaskWhileThisOneRuns")],
          ["waitAndAnswer", t("assistant.stayInTheConversationUntilItFinishes")],
        ]}
      />

      <Select
        title={t("assistant.spokenLength")}
        name="length"
        options={["short", "medium", "full"]}
      />

      <Toggle
        name="announce"
        label={t("assistant.announceWhenDone")}
        detail={t("assistant.hearTheResultThroughYourGlasses")}
        enabled
      />
    </Page>
  );
}
