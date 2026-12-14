import { useTranslation } from "../../../i18n/setup.ts";
import { Options } from "../controls/Options.tsx";
import { usePreference } from "../controls/preference.ts";

export function Routing() {
  const quickQuestionRouting = usePreference("brain", "quickQuestionRouting");
  const { t } = useTranslation();

  return (
    <Options
      {...quickQuestionRouting}
      title={t("brain.quickQuestions")}
      options={[
        ["agent", t("brain.keepThreadHistoryAndTools"), t("brain.t3")],
        ["direct-model", t("brain.skipToolsForSimpleQuestions"), t("brain.fast")],
      ]}
    />
  );
}
