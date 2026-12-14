import { useTranslation } from "../../../i18n/setup.ts";
import { useThreads } from "../../../state/threads.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Amount } from "../controls/Amount.tsx";
import { Options } from "../controls/Options.tsx";
import { usePreference } from "../controls/preference.ts";
import { Select } from "../controls/Select.tsx";
import { Row } from "../layout/Row.tsx";

export function Threads() {
  const pinned = usePreference("threads", "pinnedThreadId");
  const policy = usePreference("threads", "policy");
  const idleGapMinutes = usePreference("threads", "idleGapMinutes");
  const midRunSpeech = usePreference("threads", "midRunSpeech");
  const searchScope = usePreference("threads", "searchScope");
  const spokenResults = usePreference("threads", "spokenResults");
  const items = useThreads();
  const { t } = useTranslation();

  return (
    <Page title={t("brain.threads")}>
      <Options
        {...policy}
        title={t("brain.whenToStartAThread")}
        options={[
          ["idle-gap", t("brain.countFromTheLastRunActivity")],
          ["always-new", t("brain.keepEachRequestSeparate")],
          ["one-per-day", t("brain.startFreshAtLocalMidnight")],
          ["pinned", t("brain.keepUsingFixTheLoginTest")],
          ["follow-t3", t("brain.useTheActiveThreadOnYourServer")],
        ]}
      >
        {policy.value === "pinned" &&
          items.map((item) => (
            <Row
              key={item.id}
              label={item.title}
              selected={pinned.value === item.id}
              onPress={() => pinned.onChange(item.id)}
            />
          ))}
        {policy.value === "idle-gap" && (
          <Amount
            label={t("brain.idleGap")}
            {...idleGapMinutes}
            min={1}
            max={60}
            unit={t("brain.min")}
          />
        )}
      </Options>

      <Select
        {...midRunSpeech}
        title={t("brain.speakingDuringARun")}
        options={["steer", "queue", "parallel"]}
        note={t("brain.steerChangesTheCurrentRunQueueWaits")}
      />

      <Select
        {...searchScope}
        title={t("brain.searchScope")}
        options={["all-projects", "home-project"]}
      />

      <Amount
        label={t("brain.resultsToReadAloud")}
        detail={t("brain.hearUpToThreeMatches")}
        {...spokenResults}
        min={1}
        max={3}
      />
    </Page>
  );
}
