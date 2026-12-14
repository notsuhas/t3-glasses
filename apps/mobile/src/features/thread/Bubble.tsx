import { View } from "react-native";

import { Look } from "../../ui/art/Look.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors } from "../../ui/theme/tokens.ts";

interface IBubble {
  message: string;
  attachment?: boolean | undefined;
}

export function Bubble(props: IBubble) {
  const { message, attachment } = props;

  return (
    <View style={{ alignItems: "flex-end", gap: 7 }}>
      {attachment && (
        <View style={{ width: 232, height: 174, borderRadius: 22, overflow: "hidden" }}>
          <Look />
        </View>
      )}

      <Text
        kind="reply"
        style={{
          maxWidth: 315,
          paddingVertical: 13,
          paddingHorizontal: 18,
          borderRadius: 25,
          backgroundColor: colors.fog,
        }}
      >
        {message}
      </Text>
    </View>
  );
}
