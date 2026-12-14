import { useIsFocused, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import { StyleSheet } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { Orb } from "../../../ui/art/Orb.tsx";
import { openThread } from "../../../ui/navigation/actions.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Halo } from "../../voice/Halo.tsx";
import { useSample } from "../../voice/turn/use-sample.ts";
import { Empty } from "../Empty.tsx";
import { useResults } from "../use-results.ts";
import { Choices } from "./Choices.tsx";
import { ReadAloud } from "./ReadAloud.tsx";

const styles = StyleSheet.create({ page: { paddingTop: 32, gap: 28 } });

export function Choose() {
  const { t } = useTranslation();

  const { q, project, period } = useLocalSearchParams<{
    q?: string;
    project?: string;
    period?: string;
  }>();

  const limit = useSettings((state) => state.settings.threads.spokenResults);
  const { items, query, pending, failed, threads } = useResults(q ?? "", project, period ?? "all");
  const choices = items.slice(0, limit);
  const focused = useIsFocused();
  const [speech, setSpeech] = useState("");
  const stop = useCallback(() => setSpeech(""), []);

  useSample(focused && !!speech, speech, stop);

  function read() {
    setSpeech(
      choices
        .map((item, index) =>
          t("search.spoken", {
            number: index + 1,
            title: item.title,
            project: item.project,
          }),
        )
        .join(" "),
    );
  }

  function select(id: string) {
    stop();
    openThread(id);
  }

  return (
    <Halo>
      <Page
        title={t("search.findAThread")}
        largeTitle={false}
        content={styles.page}
        footer={
          (choices.length > 0 || !!speech) && (
            <ReadAloud speaking={!!speech} read={read} stop={stop} />
          )
        }
      >
        <Orb size={126} wave={!!speech} thinking={pending} />

        {!choices.length ? (
          <Empty query={query} hasThreads={threads.length > 0} failed={failed} pending={pending} />
        ) : (
          <Choices query={query} choices={choices} select={select} />
        )}
      </Page>
    </Halo>
  );
}
