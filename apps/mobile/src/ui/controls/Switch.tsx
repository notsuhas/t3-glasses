import { Host, Switch as NativeSwitch } from "@expo/ui";

import { useLabel } from "./use-label.ts";

interface ISwitch {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

export function Switch(props: ISwitch) {
  const { label, value, onChange } = props;
  const modifiers = useLabel(label);

  return (
    <Host colorScheme="dark" matchContents>
      <NativeSwitch modifiers={modifiers} value={value} onValueChange={onChange} />
    </Host>
  );
}
