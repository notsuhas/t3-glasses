import { semantics } from "@expo/ui/jetpack-compose/modifiers";
import { accessibilityLabel } from "@expo/ui/swift-ui/modifiers";
import { useMemo } from "react";
import { Platform } from "react-native";

const labelModifier = Platform.select({
  ios: accessibilityLabel,
  default: (label: string) => semantics({ contentDescription: label }),
});

export function useLabel(label: string) {
  return useMemo(() => [labelModifier(label)], [label]);
}
