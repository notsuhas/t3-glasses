import type { ViewStyle } from "react-native";
import Animated, { type AnimatedStyle } from "react-native-reanimated";

import { colors } from "../../ui/theme/tokens.ts";

interface IStatusDot {
  online: boolean;
  waiting: boolean;
  pulse: AnimatedStyle<ViewStyle>;
}

export function StatusDot(props: IStatusDot) {
  const { online, waiting, pulse } = props;

  return (
    <Animated.View
      style={[
        {
          width: 6,
          height: 6,
          borderRadius: 3,
          backgroundColor: online ? colors.ok : waiting ? colors.blue : colors.sub,
        },
        pulse,
      ]}
    />
  );
}
