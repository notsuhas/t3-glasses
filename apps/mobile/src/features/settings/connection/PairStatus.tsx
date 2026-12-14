import { ActivityIndicator, View } from "react-native";

import { Icon } from "../../../ui/primitives/Icon.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";

interface IPairStatus {
  tone: "progress" | "error" | "success";
  message: string;
}

export function PairStatus(props: IPairStatus) {
  const { tone, message } = props;
  const color = tone === "error" ? colors.red : tone === "success" ? colors.ok : colors.blue;

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[layout.row, { padding: 12, borderRadius: 12, backgroundColor: colors.panel }]}
    >
      {tone === "progress" ? (
        <ActivityIndicator size="small" color={color} />
      ) : (
        <Icon
          name={tone === "success" ? "checkmark.circle.fill" : "exclamationmark.circle"}
          color={color}
          size={18}
        />
      )}

      <Text style={layout.grow}>{message}</Text>
    </View>
  );
}
