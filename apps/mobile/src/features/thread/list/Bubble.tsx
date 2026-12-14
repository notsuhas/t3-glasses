import { memo } from "react";
import { StyleSheet, View } from "react-native";

import { Look } from "../../../ui/art/Look.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors } from "../../../ui/theme/tokens.ts";
import { Menu } from "../actions/Menu.tsx";

interface IBubble {
  message: string;
  attachment?: boolean | undefined;
}

const styles = StyleSheet.create({
  column: { alignItems: "flex-end", gap: 8, paddingLeft: 48 },
  photo: {
    width: 232,
    height: 174,
    borderRadius: 22,
    borderCurve: "continuous",
    overflow: "hidden",
  },
  bubble: {
    paddingVertical: 12,
    paddingHorizontal: 17,
    borderRadius: 22,
    borderCurve: "continuous",
    backgroundColor: colors.fog,
  },
});

export const Bubble = memo(function Bubble(props: IBubble) {
  const { message, attachment } = props;

  return (
    <View style={styles.column}>
      {attachment && (
        <View style={styles.photo}>
          <Look />
        </View>
      )}

      <Menu text={message}>
        <View style={styles.bubble}>
          <Text kind="reply">{message}</Text>
        </View>
      </Menu>
    </View>
  );
});
