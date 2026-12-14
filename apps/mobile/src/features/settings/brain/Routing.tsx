import { useTranslation } from "../../../i18n/setup.ts";
import { useField } from "../../../state/preferences.ts";
import { Options } from "../controls/Options.tsx";

export function Routing() {
  const field = useField();
  const { t } = useTranslation();

  return (
    <Options
      {...field("brain", "quickQuestionRouting")}
      title={t("brain.quickQuestions")}
      options={[
        ["agent", t("brain.keepThreadHistoryAndTools"), t("brain.t3")],
        ["direct-model", t("brain.skipToolsForSimpleQuestions"), t("brain.fast")],
      ]}
    />
  );
}
