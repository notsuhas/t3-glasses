import type { LegendListRef } from "@legendapp/list/react-native";
import { AnimatedLegendList } from "@legendapp/list/reanimated";
import { useLocalSearchParams } from "expo-router";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { LinearTransition } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTranslation } from "../../i18n/setup.ts";
import { Choice } from "../../ui/controls/Choice.tsx";
import { motion } from "../../ui/motion/tokens.ts";
import { useReduced } from "../../ui/motion/use-reduced.ts";
import { Text } from "../../ui/primitives/Text.tsx";
import { layout } from "../../ui/theme/tokens.ts";
import type { IThread } from "../thread/model.ts";
import { Empty } from "./Empty.tsx";
import { Field } from "./Field.tsx";
import { Result } from "./Result.tsx";
import { useResults } from "./use-results.ts";

const Filter = memo(Choice);
const periods = ["all", "today", "yesterday", "thisWeek", "earlier"];
const reflow = LinearTransition.duration(motion.SMALL).easing(motion.EASE_OUT);
const keyFor = (item: IThread) => item.id;

const styles = StyleSheet.create({
  filters: { paddingVertical: 10, minHeight: 60 },
  heading: { paddingBottom: 4 },
  list: { flexGrow: 1 },
});

export function Search() {
  const { t } = useTranslation();
  const { bottom, top, left, right } = useSafeAreaInsets();
  const { q } = useLocalSearchParams<{ q?: string }>();
  const [term, setTerm] = useState(q ?? "");
  const [project, setProject] = useState<string>();
  const [period, setPeriod] = useState("all");
  const { threads, selected, items, query, pending, failed } = useResults(term, project, period);
  const list = useRef<LegendListRef>(null);
  const reduced = useReduced();

  const projects = useMemo(
    () => [...new Set(["allProjects", ...threads.map((item) => item.project), selected])],
    [threads, selected],
  );

  const renderItem = useCallback(
    ({ item }: { item: IThread }) => <Result item={item} query={query} />,
    [query],
  );

  useEffect(() => {
    void list.current?.scrollToOffset({ offset: 0, animated: false });
  }, [query, selected, period]);

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[layout.page, { paddingTop: top, paddingLeft: left, paddingRight: right }]}
    >
      <Field query={term} onChange={setTerm} project={selected} period={period} />

      <View style={[layout.row, layout.pad, styles.filters]}>
        <Filter
          inline
          label={t("search.project")}
          value={selected}
          options={projects}
          onChange={setProject}
        />

        <Filter
          inline
          label={t("search.period")}
          value={period}
          options={periods}
          onChange={setPeriod}
        />
      </View>

      <Text kind="section" accessibilityRole="header" style={[layout.pad, styles.heading]}>
        {t(query ? "search.results" : "search.recent")}
      </Text>

      <AnimatedLegendList
        recycleItems={false}
        ref={list}
        style={layout.grow}
        contentContainerStyle={[styles.list, { paddingBottom: bottom + 12 }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        maintainVisibleContentPosition={false}
        estimatedItemSize={132}
        data={items}
        extraData={query}
        keyExtractor={keyFor}
        renderItem={renderItem}
        {...(reduced ? {} : { itemLayoutAnimation: reflow })}
        ListEmptyComponent={
          <Empty query={query} pending={pending} failed={failed} hasThreads={threads.length > 0} />
        }
      />
    </KeyboardAvoidingView>
  );
}
