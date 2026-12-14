import type { ComponentRef, ReactNode, Ref } from "react";
import { StyleSheet, type LayoutChangeEvent, type View } from "react-native";
import { KeyboardStickyView } from "react-native-keyboard-controller";
import Animated from "react-native-reanimated";

interface IDock {
  ref: Ref<ComponentRef<typeof View>>;
  inset: number;
  onLayout: (event: LayoutChangeEvent) => void;
  accessory?: ReactNode;
  children: ReactNode;
}

const styles = StyleSheet.create({
  stage: { ...StyleSheet.absoluteFill, justifyContent: "flex-end" },
});

// Floats the composer over the list and rides the keyboard frame by frame on the UI thread.
export function Dock(props: IDock) {
  const { ref, inset, onLayout, accessory, children } = props;

  return (
    <Animated.View style={styles.stage} pointerEvents="box-none">
      <KeyboardStickyView offset={{ opened: inset }} pointerEvents="box-none">
        {accessory}

        <Animated.View ref={ref} onLayout={onLayout}>
          {children}
        </Animated.View>
      </KeyboardStickyView>
    </Animated.View>
  );
}
