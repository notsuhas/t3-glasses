import { useContext, type ReactNode } from "react";
import {
  Pressable,
  StyleSheet,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated from "react-native-reanimated";

import { InteractiveGlassContext } from "../glass/context.ts";
import { colors } from "../theme/tokens.ts";
import { usePress } from "./use-press.ts";

const Surface = Animated.createAnimatedComponent(Pressable);

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFill, backgroundColor: colors.highlight },
});

interface IPress extends Omit<PressableProps, "style" | "children"> {
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
  feedback?: "scale" | "row";
  highlightStyle?: StyleProp<ViewStyle>;
}

export function Press(props: IPress) {
  const { children, style, feedback = "scale", highlightStyle, disabled, ...rest } = props;
  const row = feedback === "row";
  const glass = useContext(InteractiveGlassContext);
  const press = usePress(row, !!disabled || glass);

  if (glass)
    return (
      <Pressable accessibilityRole="button" {...rest} disabled={disabled} style={style}>
        {children}
      </Pressable>
    );

  return (
    <GestureDetector gesture={press.gesture}>
      <Surface
        accessibilityRole="button"
        {...rest}
        disabled={disabled}
        style={row || disabled ? style : [style, press.feedback]}
      >
        {row && (
          <Animated.View
            pointerEvents="none"
            style={[styles.fill, highlightStyle, press.feedback]}
          />
        )}

        {children}
      </Surface>
    </GestureDetector>
  );
}
