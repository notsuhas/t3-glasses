import { Host } from "@expo/ui";
import { Stepper as NativeStepper } from "@expo/ui/swift-ui";
import { accessibilityValue, labelsHidden } from "@expo/ui/swift-ui/modifiers";
import { useMemo } from "react";

interface IStepper {
  label: string;
  spoken: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onValueChange: (value: number) => void;
}

export default function Stepper(props: IStepper) {
  const { label, spoken, ...range } = props;
  const modifiers = useMemo(() => [labelsHidden(), accessibilityValue(spoken)], [spoken]);

  return (
    <Host colorScheme="dark" matchContents>
      <NativeStepper {...range} label={label} modifiers={modifiers} />
    </Host>
  );
}
