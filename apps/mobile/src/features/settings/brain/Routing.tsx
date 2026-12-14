import { useTranslation } from "../../../i18n/setup.ts";
import { Options } from "../controls/Options.tsx";

export function Routing() {
  const { t } = useTranslation();

  return (
    <Options
      name="routing"
      title={t("brain.quickQuestions")}
      options={[
        ["useTheAgent", t("brain.keepThreadHistoryAndTools"), t("brain.t3")],
        ["useTheDirectModel", t("brain.skipToolsForSimpleQuestions"), t("brain.fast")],
      ]}
    />
  );
}
