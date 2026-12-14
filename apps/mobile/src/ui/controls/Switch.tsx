import { Host, Switch as NativeSwitch } from "@expo/ui";

interface ISwitch {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

export function Switch(props: ISwitch) {
  const { label, value, onChange } = props;

  return (
    <Host colorScheme="dark" matchContents accessibilityLabel={label}>
      <NativeSwitch value={value} onValueChange={onChange} />
    </Host>
  );
}
