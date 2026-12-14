import { useTranslation } from "../../../i18n/setup.ts";
import { useField } from "../../../state/preferences.ts";
import { useThreads } from "../../../state/threads.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Amount } from "../controls/Amount.tsx";
import { Options } from "../controls/Options.tsx";
import { Select } from "../controls/Select.tsx";

export function Threads() {
  const field = useField();
  const items = useThreads();
  const pinned = field("threads", "pinnedThreadId");
  const { t } = useTranslation();

  return (
    <Page title={t("brain.threads")}>
      <Options
        {...field("threads", "policy")}
        title={t("brain.whenToStartAThread")}
        options={[
          ["idle-gap", t("brain.countFromTheLastRunActivity")],
          ["always-new", t("brain.keepEachRequestSeparate")],
          ["one-per-day", t("brain.startFreshAtLocalMidnight")],
          ["pinned", t("brain.keepUsingFixTheLoginTest")],
          ["follow-t3", t("brain.useTheActiveThreadOnYourServer")],
        ]}
      >
        {field("threads", "policy").value === "pinned" &&
          items.map((item) => (
            <Row
              key={item.id}
              label={item.title}
              selected={pinned.value === item.id}
              onPress={() => pinned.onChange(item.id)}
            />
          ))}
        <Amount
          label={t("brain.idleGap")}
          {...field("threads", "idleGapMinutes")}
          min={1}
          max={60}
          unit={t("brain.min")}
        />
      </Options>

      <Select
        {...field("threads", "midRunSpeech")}
        title={t("brain.speakingDuringARun")}
        options={["steer", "queue", "parallel"]}
        note={t("brain.steerChangesTheCurrentRunQueueWaits")}
      />

      <Select
        {...field("threads", "searchScope")}
        title={t("brain.searchScope")}
        options={["all-projects", "home-project"]}
      />

      <Amount
        label={t("brain.resultsToReadAloud")}
        detail={t("brain.hearUpToThreeMatches")}
        {...field("threads", "spokenResults")}
        min={1}
        max={3}
      />
    </Page>
  );
}
