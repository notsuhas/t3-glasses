import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";

import { useTranslation } from "../../i18n/setup.ts";
import { useSettings } from "../../state/preferences.ts";
import { useThreads } from "../../state/threads.ts";
import { Choice } from "../../ui/controls/Choice.tsx";
import { openThread } from "../../ui/navigation/actions.ts";
import { Page } from "../../ui/navigation/Page.tsx";
import { Chip } from "../../ui/primitives/Chip.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";
import { Match } from "./Match.tsx";
import { useResults } from "./use-results.ts";

const all = "allProjects";

export function Search() {
  const { t } = useTranslation();

  const { q } = useLocalSearchParams<{ q?: string }>();
  const threads = useThreads();
  const settings = useSettings((state) => state.settings);
  const [query, setQuery] = useState(q ?? "");

  const [scope, setScope] = useState(
    settings.threads.searchScope === "home-project" ? settings.brain.project : all,
  );

  const [period, setPeriod] = useState("thisWeek");

  const term = query.trim();

  const results = useResults(
    threads.filter(
      (item) =>
        (scope === all || scope === item.project) &&
        (period === "thisWeek" || period === item.group),
    ),
    term,
  );

  return (
    <Page title={t("common.search")}>
      <View style={[layout.row, layout.field]}>
        <Icon name="magnifyingglass" />

        <TextInput
          style={[layout.input, layout.grow]}
          placeholder={t("search.searchThreads")}
          placeholderTextColor={colors.sub}
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
        />

        {!!query && (
          <Pressable
            hitSlop={10}
            accessibilityLabel={t("search.clear")}
            onPress={() => setQuery("")}
          >
            <Icon name="xmark" size={16} />
          </Pressable>
        )}

        <Pressable
          hitSlop={8}
          accessibilityLabel={t("search.voiceSearch")}
          onPress={() => router.push({ pathname: "/choose", params: { q: query } })}
        >
          <Icon name="mic" />
        </Pressable>
      </View>

      <View style={layout.row}>
        <Choice
          inline
          label={t("search.project")}
          value={scope}
          options={[all, ...new Set(threads.map((item) => item.project))]}
          onChange={setScope}
        />

        <Choice
          inline
          label={t("search.period")}
          value={period}
          options={["thisWeek", "today", "yesterday"]}
          onChange={setPeriod}
        />
      </View>

      {!results.length && (
        <Text center kind="caption">
          {t("search.noMatchingThreads")}
        </Text>
      )}

      {results.map((item) => (
        <Pressable
          key={item.id}
          onPress={() => openThread(item.id)}
          style={[layout.divider, layout.stack, { paddingBottom: 20 }]}
        >
          <View style={[layout.row, { justifyContent: "space-between" }]}>
            <Match heading value={item.title} query={term} />

            <Text kind="caption">{item.time}</Text>
          </View>

          <Match value={item.snippet ?? item.summary} query={term} />

          <View style={layout.row}>
            <Chip label={item.project} icon="folder" />
          </View>
        </Pressable>
      ))}
    </Page>
  );
}
