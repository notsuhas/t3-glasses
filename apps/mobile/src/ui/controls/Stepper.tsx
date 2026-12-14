import { Host, Stepper as NativeStepper } from "@expo/ui/swift-ui";
import { labelsHidden } from "@expo/ui/swift-ui/modifiers";

interface IStepper {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onValueChange: (value: number) => void;
}

export default function Stepper(props: IStepper) {
  const { label, ...range } = props;

  return (
    <Host colorScheme="dark" matchContents>
      <NativeStepper {...range} label={label} modifiers={[labelsHidden()]} />
    </Host>
  );
}
