import { useTranslation } from "../../../i18n/setup.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Amount } from "../controls/Amount.tsx";
import { Options } from "../controls/Options.tsx";
import { Select } from "../controls/Select.tsx";

export function Threads() {
  const { t } = useTranslation();

  return (
    <Page title={t("brain.threads")}>
      <Options
        name="policy"
        title={t("brain.whenToStartAThread")}
        options={[
          ["afterAnIdleGap", t("brain.countFromTheLastRunActivity")],
          ["alwaysNew", t("brain.keepEachRequestSeparate")],
          ["onePerDay", t("brain.startFreshAtLocalMidnight")],
          ["pinnedThread", t("brain.keepUsingFixTheLoginTest")],
          ["followT3", t("brain.useTheActiveThreadOnYourServer")],
        ]}
      >
        <Amount
          label={t("brain.idleGap")}
          name="gap"
          initial={10}
          min={1}
          max={60}
          unit={t("brain.min")}
        />
      </Options>

      <Select
        name="during"
        title={t("brain.speakingDuringARun")}
        options={["steer", "queue"]}
        note={t("brain.steerChangesTheCurrentRunQueueWaits")}
      />

      <Select
        name="scope"
        title={t("brain.searchScope")}
        options={["allProjects", "assistantProject"]}
      />

      <Amount
        label={t("brain.resultsToReadAloud")}
        detail={t("brain.hearUpToThreeMatches")}
        initial={2}
        name="results"
        min={1}
        max={3}
      />
    </Page>
  );
}
