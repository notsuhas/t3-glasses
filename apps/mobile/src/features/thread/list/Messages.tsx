import { KeyboardAwareLegendList } from "@legendapp/list/keyboard";
import type { LegendListRef } from "@legendapp/list/react-native";
import { useState, type Ref } from "react";
import { StyleSheet } from "react-native";
import type { SharedValue } from "react-native-reanimated";

import { layout } from "../../../ui/theme/tokens.ts";
import { resize } from "../motion.ts";
import type { TRow } from "../rows.ts";
import { Row } from "./Row.tsx";
import { SeenContext } from "./use-entering.ts";

interface IMessages {
  ref: Ref<LegendListRef>;
  rows: TRow[];
  top: number;
  bottom: number;
  inset: SharedValue<number>;
  streaming: boolean;
}

const ESTIMATED_ROW = 96;

const styles = StyleSheet.create({
  content: { ...layout.pad, paddingBottom: 8 },
});

function keyOf(row: TRow) {
  return row.key;
}

function kindOf(row: TRow) {
  return row.kind;
}

function render(info: { item: TRow }) {
  return <Row row={info.item} />;
}

export function Messages(props: IMessages) {
  const { ref, rows, top, bottom, inset, streaming } = props;
  const [seen] = useState(() => new Set(rows.map(keyOf)));

  // Rows sliding under a reply that grows every frame would trail and overlap it.
  const slide = streaming ? {} : { itemLayoutAnimation: resize };

  return (
    <SeenContext value={seen}>
      <KeyboardAwareLegendList
        recycleItems={false}
        ref={ref}
        data={rows}
        keyExtractor={keyOf}
        getItemType={kindOf}
        renderItem={render}
        estimatedItemSize={ESTIMATED_ROW}
        {...slide}
        alignItemsAtEnd
        initialScrollAtEnd
        maintainScrollAtEnd
        maintainVisibleContentPosition
        keyboardLiftBehavior="always"
        keyboardOffset={bottom}
        contentInsetEndAdjustment={inset}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingTop: top }]}
        scrollIndicatorInsets={{ top }}
        style={layout.grow}
      />
    </SeenContext>
  );
}
