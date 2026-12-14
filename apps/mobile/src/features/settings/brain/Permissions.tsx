import { router } from "expo-router";

import { t, optionLabel } from "../../../i18n/setup.ts";
import { useField, useSettings } from "../../../state/preferences.ts";
import { useSession } from "../../../state/session.ts";
import { useLaunchMode, useAgent } from "../../../state/t3/agents.ts";
import { Switch } from "../../../ui/controls/Switch.tsx";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { Amount } from "../controls/Amount.tsx";
import { Select } from "../controls/Select.tsx";
import { Toggle } from "../controls/Toggle.tsx";

const explanations: Record<string, string> = {
  "approval-required": t("brain.askBeforeEditsAndCommands"),
  "auto-accept-edits": t("brain.allowEditsAskBeforeCommands"),
  auto: t("brain.letT3DecideWhenToAsk"),
};

export function Permissions() {
  const field = useField();
  const { provider } = useAgent();
  const { set } = useSettings();
  const { fullAccess, setAccess } = useSession();
  const { modes, selected, dangerous } = useLaunchMode();

  return (
    <Page title={t("common.permissions")}>
      {modes.length || dangerous ? (
        <Section
          title={t("brain.providerLaunchMode", { provider })}
          note={t("brain.onlyModesSupportedByProviderAppearHere", { provider })}
        >
          {modes.map((mode) => (
            <Row
              key={mode}
              label={optionLabel(mode)}
              detail={explanations[mode]}
              selected={fullAccess !== provider && mode === selected}
              onPress={() => {
                setAccess(null);

                set("permissions", { launchMode: mode });
              }}
            />
          ))}

          {dangerous && (
            <Row
              label={t("brain.dangerousMode")}
              detail={t("brain.fullAccessSkipsApprovalChecks")}
              end={
                <Switch
                  label={t("brain.dangerousMode")}
                  value={fullAccess === provider}
                  onChange={(value) => (value ? router.push("/full-access") : setAccess(null))}
                />
              }
            />
          )}
        </Section>
      ) : (
        <Text>{t("brain.directModelsHaveNoToolsOrLaunch")}</Text>
      )}

      <Section title={t("brain.approvals")} flat>
        <Select
          {...field("permissions", "unansweredApprovals")}
          title={t("brain.ifYouDontAnswer")}
          options={["stay-pending", "decline"]}
        />

        <Amount
          label={t("brain.autoDeclineAfter")}
          detail={t("brain.onlyUsedWhenSetToDecline")}
          {...field("permissions", "approvalTimeoutSeconds")}
          min={15}
          max={300}
          step={15}
          unit={t("brain.s")}
        />
      </Section>

      <Section title={t("access.confirmations")}>
        <Toggle
          {...field("permissions", "confirmCrossProject")}
          label={t("brain.crossProjectLaunches")}
          detail={t("brain.confirmBeforeSwitchingProjects")}
        />
      </Section>
    </Page>
  );
}
