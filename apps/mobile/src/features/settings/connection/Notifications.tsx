import { useTranslation } from "../../../i18n/setup.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { usePreference } from "../controls/preference.ts";
import { Toggle } from "../controls/Toggle.tsx";
import { Section } from "../layout/Section.tsx";

export function Notifications() {
  const runFinished = usePreference("notifications", "runFinished");
  const needsApproval = usePreference("notifications", "needsApproval");
  const listeningStopped = usePreference("notifications", "listeningStopped");
  const { t } = useTranslation();

  return (
    <Page title={t("connection.notifications")}>
      <Section title={t("connection.whenYourGlassesAreOff")}>
        <Toggle
          {...runFinished}
          label={t("connection.runFinished")}
          detail={t("connection.showAShortSummaryAndFilesChanged")}
        />

        <Toggle
          {...needsApproval}
          label={t("connection.needsApproval")}
          detail={t("connection.seeTheCommandBeforeYouDecide")}
        />

        <Toggle
          {...listeningStopped}
          label={t("connection.assistantStopped")}
          detail={t("connection.tapTheAlertToStartListeningAgain")}
        />
      </Section>
    </Page>
  );
}
