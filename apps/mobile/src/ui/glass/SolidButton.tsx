import type { ViewProps } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated from "react-native-reanimated";

import { usePress } from "../motion/use-press.ts";

export function SolidButton(props: ViewProps) {
  const { style, ...rest } = props;
  const { gesture, feedback } = usePress(false);

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View {...rest} style={[style, feedback]} />
    </GestureDetector>
  );
}
