import { router } from "expo-router";
import { Pressable } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { Orb } from "../../../ui/art/Orb.tsx";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { layout } from "../../../ui/theme/tokens.ts";
import { Select } from "../controls/Select.tsx";
import { Toggle } from "../controls/Toggle.tsx";

function showLock() {
  router.push("/lock");
}

export function Notifications() {
  const { t } = useTranslation();

  return (
    <Page title={t("connection.notifications")}>
      <Section title={t("connection.whenYourGlassesAreOff")}>
        <Toggle
          name="finished"
          label={t("connection.runFinished")}
          detail={t("connection.showAShortSummaryAndFilesChanged")}
          enabled
        />

        <Toggle
          name="approval"
          label={t("connection.needsApproval")}
          detail={t("connection.seeTheCommandBeforeYouDecide")}
          enabled
        />

        <Toggle
          name="stopped"
          label={t("connection.assistantStopped")}
          detail={t("connection.tapTheAlertToStartListeningAgain")}
          enabled
        />
      </Section>

      <Section title={t("connection.digest")}>
        <Toggle
          name="daily"
          label={t("connection.dailySummary")}
          detail={t("connection.getOneRecapOfCompletedAndOpen")}
        />

        <Select
          inline
          name="delivery"
          title={t("connection.deliveryTime")}
          note={t("connection.usesYourLocalTime")}
          options={["value600PM", "value800AM", "value1200PM", "value900PM"]}
        />
      </Section>

      <Section
        title={t("connection.example")}
        flat
        action={<Button tone="link" label={t("connection.lockScreen")} onPress={showLock} />}
      >
        <Pressable style={[layout.panel, layout.row]} onPress={showLock}>
          <Orb size={40} />

          <Text style={layout.grow}>{t("connection.claudeCodeFinishedTheLoginFixTwo")}</Text>
        </Pressable>
      </Section>
    </Page>
  );
}
