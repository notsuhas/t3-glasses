import { router } from "expo-router";
import { Pressable } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { useField } from "../../../state/preferences.ts";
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
  const field = useField();
  const { t } = useTranslation();

  return (
    <Page title={t("connection.notifications")}>
      <Section title={t("connection.whenYourGlassesAreOff")}>
        <Toggle
          {...field("notifications", "runFinished")}
          label={t("connection.runFinished")}
          detail={t("connection.showAShortSummaryAndFilesChanged")}
        />

        <Toggle
          {...field("notifications", "needsApproval")}
          label={t("connection.needsApproval")}
          detail={t("connection.seeTheCommandBeforeYouDecide")}
        />

        <Toggle
          {...field("notifications", "listeningStopped")}
          label={t("connection.assistantStopped")}
          detail={t("connection.tapTheAlertToStartListeningAgain")}
        />
      </Section>

      <Section title={t("connection.digest")}>
        <Toggle
          {...field("notifications", "dailySummary")}
          label={t("connection.dailySummary")}
          detail={t("connection.getOneRecapOfCompletedAndOpen")}
        />

        <Select
          inline
          {...field("notifications", "dailySummaryTime")}
          title={t("connection.deliveryTime")}
          note={t("connection.usesYourLocalTime")}
          options={["18:00", "08:00", "12:00", "21:00"]}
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
