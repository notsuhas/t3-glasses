import { Host, Picker } from "@expo/ui";
import { SegmentedControl } from "@expo/ui/community/segmented-control";

import { optionLabel } from "../../i18n/setup.ts";

interface IChoice {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  inline?: boolean;
}

export function Choice(props: IChoice) {
  const { label, options, value, onChange, inline } = props;

  if (!inline)
    return (
      <SegmentedControl
        appearance="dark"
        values={options.map(optionLabel)}
        selectedIndex={options.indexOf(value)}
        accessibilityLabel={label}
        onChange={(event) => {
          const selected = options[event.nativeEvent.selectedSegmentIndex];

          if (selected) onChange(selected);
        }}
      />
    );

  return (
    <Host colorScheme="dark" matchContents style={{ maxWidth: "58%", flexShrink: 1 }}>
      <Picker accessibilityLabel={label} selectedValue={value} onValueChange={onChange}>
        {options.map((option) => (
          <Picker.Item key={option} label={optionLabel(option)} value={option} />
        ))}
      </Picker>
    </Host>
  );
}
