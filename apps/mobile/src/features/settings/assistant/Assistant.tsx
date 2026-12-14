import { router } from "expo-router";

import { useTranslation } from "../../../i18n/setup.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Field } from "../controls/Field.tsx";
import { Options } from "../controls/Options.tsx";
import { usePreference } from "../controls/preference.ts";
import { Select } from "../controls/Select.tsx";
import { Toggle } from "../controls/Toggle.tsx";
import { Row } from "../layout/Row.tsx";
import { Section } from "../layout/Section.tsx";

export function Assistant() {
  const userName = usePreference("assistant", "userName");
  const name = usePreference("assistant", "name");
  const wakePhrase = usePreference("assistant", "wakePhrase");
  const heyMetaAppName = usePreference("assistant", "heyMetaAppName");
  const replyStyle = usePreference("assistant", "replyStyle");
  const spokenLength = usePreference("assistant", "spokenLength");
  const announceWhenDone = usePreference("assistant", "announceWhenDone");
  const { t } = useTranslation();

  return (
    <Page title={t("assistant.assistant")}>
      <Section title={t("assistant.names")}>
        <Field {...userName} label={t("assistant.userName")} />
        <Field {...name} label={t("assistant.assistantName")} />

        <Field {...wakePhrase} label={t("assistant.wakePhrase")} />

        <Field {...heyMetaAppName} label={t("assistant.launchNameInCompanionApp")} />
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
        {...replyStyle}
        options={[
          ["dispatch-and-report", t("assistant.startAnotherTaskWhileThisOneRuns")],
          ["wait-and-answer", t("assistant.stayInTheConversationUntilItFinishes")],
        ]}
      />

      <Select
        title={t("assistant.spokenLength")}
        {...spokenLength}
        options={["short", "medium", "full"]}
      />

      <Section>
        <Toggle
          {...announceWhenDone}
          label={t("assistant.announceWhenDone")}
          detail={t("assistant.hearTheResultThroughYourGlasses")}
        />
      </Section>
    </Page>
  );
}
