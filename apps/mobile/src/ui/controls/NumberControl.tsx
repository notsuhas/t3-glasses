import { Host, Slider } from "@expo/ui";
import { lazy, Suspense, useCallback } from "react";
import { Platform, StyleSheet, View } from "react-native";

import { Text } from "../primitives/Text.tsx";
import { layout, space } from "../theme/tokens.ts";
import { useLabel } from "./use-label.ts";

const Stepper = lazy(() => import("./Stepper.tsx"));
const hasStepper = Platform.select({ ios: true, default: false });

const styles = StyleSheet.create({
  control: { ...layout.row, gap: space.sm, flexShrink: 1 },
  value: { textAlign: "right", fontVariant: ["tabular-nums"], minWidth: 44 },
  slider: { width: 116, height: 44, flexShrink: 1, minWidth: 80 },
  stepper: { minWidth: 94, minHeight: 32, justifyContent: "center" },
});

interface INumberControl {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  format?: (value: number) => string;
  slider?: boolean;
  onChange: (value: number) => void;
}

export function NumberControl(props: INumberControl) {
  const { label, value, min, max, unit = "", format, step = 1, slider, onChange } = props;
  const spoken = format ? format(value) : `${value}${unit}`;
  const modifiers = useLabel(label, spoken);

  const change = useCallback(
    (next: number) => {
      const rounded = Math.max(min, Math.min(max, Number(next.toPrecision(12))));

      onChange(rounded);
    },
    [min, max, onChange],
  );

  return (
    <View style={styles.control}>
      <Text bold style={styles.value} accessibilityElementsHidden importantForAccessibility="no">
        {spoken}
      </Text>

      {slider || !hasStepper ? (
        <Host colorScheme="dark" style={styles.slider}>
          <Slider
            min={min}
            max={max}
            step={step}
            value={value}
            onValueChange={change}
            modifiers={modifiers}
          />
        </Host>
      ) : (
        <View style={styles.stepper}>
          <Suspense fallback={null}>
            <Stepper
              min={min}
              max={max}
              step={step}
              value={value}
              onValueChange={change}
              label={label}
              spoken={spoken}
            />
          </Suspense>
        </View>
      )}
    </View>
  );
}
