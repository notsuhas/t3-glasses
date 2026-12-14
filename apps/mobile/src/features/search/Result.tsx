import { memo } from "react";
import { Keyboard, StyleSheet, View } from "react-native";

import { Press } from "../../ui/motion/Press.tsx";
import { openThread } from "../../ui/navigation/actions.ts";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";
import type { IThread } from "../thread/model.ts";
import { Match } from "./Match.tsx";

interface IResult {
  item: IThread;
  query: string;
}

const styles = StyleSheet.create({
  row: { gap: 7, paddingVertical: 17 },
  title: { justifyContent: "space-between", alignItems: "baseline" },
  project: {
    backgroundColor: colors.fog,
    alignSelf: "flex-start",
    maxWidth: "100%",
    borderRadius: 18,
    paddingHorizontal: 11,
    paddingVertical: 5,
    gap: 5,
    marginTop: 4,
  },
});

export const Result = memo(function Result(props: IResult) {
  const { item, query } = props;
  const snippet = item.snippet ?? item.summary;

  function open() {
    Keyboard.dismiss();
    openThread(item.id);
  }

  return (
    <Press feedback="row" onPress={open} style={layout.pad}>
      <View style={[layout.divider, styles.row]}>
        <View style={[layout.row, styles.title]}>
          <Match heading value={item.title} query={query} />

          <Text kind="caption" numberOfLines={1}>
            {item.time}
          </Text>
        </View>

        {!!snippet && <Match value={snippet} query={query} />}

        <View style={[layout.row, styles.project]}>
          <Icon name="folder" size={15} color={colors.sub} />

          <Text kind="caption" numberOfLines={1} style={{ flexShrink: 1 }}>
            {item.project}
          </Text>
        </View>
      </View>
    </Press>
  );
});
