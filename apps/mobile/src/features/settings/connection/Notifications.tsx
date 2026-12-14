import { router } from "expo-router";

import { useTranslation } from "../../../i18n/setup.ts";
import { Orb } from "../../../ui/art/Orb.tsx";
import { Press } from "../../../ui/motion/Press.tsx";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Icon } from "../../../ui/primitives/Icon.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";
import { usePreference } from "../controls/preference.ts";
import { Select } from "../controls/Select.tsx";
import { Toggle } from "../controls/Toggle.tsx";
import { Section } from "../layout/Section.tsx";

function showLock() {
  router.push("/lock");
}

export function Notifications() {
  const runFinished = usePreference("notifications", "runFinished");
  const needsApproval = usePreference("notifications", "needsApproval");
  const listeningStopped = usePreference("notifications", "listeningStopped");
  const dailySummary = usePreference("notifications", "dailySummary");
  const dailySummaryTime = usePreference("notifications", "dailySummaryTime");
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

      <Section title={t("connection.digest")}>
        <Toggle
          {...dailySummary}
          label={t("connection.dailySummary")}
          detail={t("connection.getOneRecapOfCompletedAndOpen")}
        />

        {dailySummary.value && (
          <Select
            inline
            {...dailySummaryTime}
            title={t("connection.deliveryTime")}
            note={t("connection.usesYourLocalTime")}
            options={["18:00", "08:00", "12:00", "21:00"]}
          />
        )}
      </Section>

      <Section title={t("connection.example")} flat>
        <Press
          accessibilityLabel={t("connection.claudeCodeFinishedTheLoginFixTwo")}
          accessibilityHint={t("connection.previewOnTheLockScreen")}
          style={[layout.panel, layout.row]}
          onPress={showLock}
        >
          <Orb size={40} />

          <Text style={layout.grow}>{t("connection.claudeCodeFinishedTheLoginFixTwo")}</Text>

          <Icon name="chevron.right" size={14} color={colors.sub} />
        </Press>
      </Section>
    </Page>
  );
}
