import { router } from "expo-router";
import { Platform } from "react-native";

import { t, optionLabel } from "../../../i18n/setup.ts";
import { useAgent, useSettings } from "../../../state/preferences.ts";
import { providers } from "../../../state/preview/data.ts";
import { useSession } from "../../../state/session.ts";
import { Switch } from "../../../ui/controls/Switch.tsx";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { Amount } from "../controls/Amount.tsx";
import { Select } from "../controls/Select.tsx";
import { Toggle } from "../controls/Toggle.tsx";

const explanations: Record<string, string> = {
  approvalRequired: t("brain.askBeforeEditsAndCommands"),
  autoAcceptEdits: t("brain.allowEditsAskBeforeCommands"),
  auto: t("brain.letT3DecideWhenToAsk"),
};

export function Permissions() {
  const { provider } = useAgent();
  const { values, set } = useSettings();
  const { fullAccess, setAccess } = useSession();
  const modes = providers.find((item) => item.name === provider)?.modes ?? [];
  const requested = String(values.mode ?? "auto");
  const selected = modes.includes(requested) ? requested : modes[0];

  return (
    <Page title={t("common.permissions")}>
      {modes.length ? (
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

                set({ mode });
              }}
            />
          ))}

          <Row
            label={t("brain.dangerousMode")}
            detail={t("brain.fullAccessSkipsApprovalChecks")}
            end={
              <Switch
                label={t("brain.dangerousMode")}
                value={fullAccess === provider}
                onChange={(value) => (value ? router.push("/face") : setAccess(null))}
              />
            }
          />
        </Section>
      ) : (
        <Text>{t("brain.directModelsHaveNoToolsOrLaunch")}</Text>
      )}

      <Section title={t("brain.approvals")} flat>
        <Select
          name="unanswered"
          title={t("brain.ifYouDontAnswer")}
          options={["stayPending", "decline"]}
        />

        <Amount
          label={t("brain.autoDeclineAfter")}
          detail={t("brain.onlyUsedWhenSetToDecline")}
          initial={60}
          name="timeout"
          min={15}
          max={300}
          step={15}
          unit={t("brain.s")}
        />
      </Section>

      <Section title={t(Platform.OS === "ios" ? "common.faceID" : "common.faceIDAndroid")}>
        <Toggle
          name="crossProject"
          label={t("brain.crossProjectLaunches")}
          detail={t("brain.confirmBeforeSwitchingProjects")}
          enabled
        />
      </Section>
    </Page>
  );
}
