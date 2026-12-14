import { semantics } from "@expo/ui/jetpack-compose/modifiers";
import { accessibilityLabel, accessibilityValue } from "@expo/ui/swift-ui/modifiers";
import { useMemo } from "react";
import { Platform } from "react-native";

// Compose controls announce their own value; SwiftUI needs it spelled out with the unit.
const labelModifiers = Platform.select({
  android: (label: string) => [semantics({ contentDescription: label })],
  default: (label: string, value?: string) =>
    value === undefined
      ? [accessibilityLabel(label)]
      : [accessibilityLabel(label), accessibilityValue(value)],
});

export function useLabel(label: string, value?: string) {
  return useMemo(() => labelModifiers(label, value), [label, value]);
}
