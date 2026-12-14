import { Host, Slider } from "@expo/ui";
import { lazy, Suspense } from "react";
import { Platform, View } from "react-native";

import { Text } from "../primitives/Text.tsx";
import { layout } from "../theme/tokens.ts";

const Stepper = lazy(() => import("./Stepper.tsx"));

interface INumberControl {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  slider?: boolean;
  onChange: (value: number) => void;
}

export function NumberControl(props: INumberControl) {
  const { label, value, min, max, unit = "", step = 1, slider, onChange } = props;

  const range = {
    min,
    max,
    step,
    value,
    onValueChange: (next: number) => onChange(Number(next.toFixed(2))),
  };

  return (
    <View style={layout.row}>
      <Text bold>
        {value}
        {unit}
      </Text>

      {slider || Platform.select({ ios: false, android: true, default: true }) ? (
        <Host colorScheme="dark" accessibilityLabel={label} style={{ width: 115, height: 40 }}>
          <Slider {...range} />
        </Host>
      ) : (
        <Suspense fallback={null}>
          <Stepper {...range} label={label} />
        </Suspense>
      )}
    </View>
  );
}
