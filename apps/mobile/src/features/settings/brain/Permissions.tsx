import { router } from "expo-router";

import { t, optionLabel } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { useSession } from "../../../state/session.ts";
import { useLaunchMode, useAgent } from "../../../state/t3/agents.ts";
import { Switch } from "../../../ui/controls/Switch.tsx";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { Amount } from "../controls/Amount.tsx";
import { usePreference } from "../controls/preference.ts";
import { Select } from "../controls/Select.tsx";
import { Toggle } from "../controls/Toggle.tsx";
import { Row } from "../layout/Row.tsx";
import { Section } from "../layout/Section.tsx";

const explanations: Record<string, string> = {
  "approval-required": t("brain.askBeforeEditsAndCommands"),
  "auto-accept-edits": t("brain.allowEditsAskBeforeCommands"),
  auto: t("brain.letT3DecideWhenToAsk"),
};

function Approvals() {
  const unansweredApprovals = usePreference("permissions", "unansweredApprovals");
  const approvalTimeoutSeconds = usePreference("permissions", "approvalTimeoutSeconds");

  return (
    <>
      <Select
        {...unansweredApprovals}
        title={t("brain.ifYouDontAnswer")}
        options={["stay-pending", "decline"]}
      />

      {unansweredApprovals.value === "decline" && (
        <Section>
          <Amount
            label={t("brain.autoDeclineAfter")}
            {...approvalTimeoutSeconds}
            min={15}
            max={300}
            step={15}
            unit={t("brain.s")}
          />
        </Section>
      )}
    </>
  );
}

export function Permissions() {
  const confirmCrossProject = usePreference("permissions", "confirmCrossProject");
  const { provider } = useAgent();
  const set = useSettings((state) => state.set);
  const fullAccess = useSession((state) => state.fullAccess);
  const setAccess = useSession((state) => state.setAccess);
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

      <Approvals />

      <Section title={t("access.confirmations")}>
        <Toggle
          {...confirmCrossProject}
          label={t("brain.crossProjectLaunches")}
          detail={t("brain.confirmBeforeSwitchingProjects")}
        />
      </Section>
    </Page>
  );
}
