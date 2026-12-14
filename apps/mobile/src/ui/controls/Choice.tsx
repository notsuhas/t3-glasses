import { Host, Picker } from "@expo/ui";
import { SegmentedControl } from "@expo/ui/community/segmented-control";
import { useMemo } from "react";
import { StyleSheet } from "react-native";

import { optionLabel } from "../../i18n/setup.ts";

const styles = StyleSheet.create({
  menu: { maxWidth: "58%", minHeight: 44, flexShrink: 1 },
  segmented: { minHeight: 32 },
});

interface IChoice {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  inline?: boolean;
}

export function Choice(props: IChoice) {
  const { label, options, value, onChange, inline } = props;

  const labels = useMemo(() => options.map(optionLabel), [options]);

  if (!inline)
    return (
      <SegmentedControl
        appearance="dark"
        values={labels}
        style={styles.segmented}
        selectedIndex={options.indexOf(value)}
        accessibilityLabel={label}
        onChange={(event) => {
          const selected = options[event.nativeEvent.selectedSegmentIndex];

          if (selected !== undefined) onChange(selected);
        }}
      />
    );

  return (
    <Host colorScheme="dark" matchContents style={styles.menu}>
      <Picker accessibilityLabel={label} selectedValue={value} onValueChange={onChange}>
        {options.map((option, index) => (
          <Picker.Item key={option} label={labels[index] ?? option} value={option} />
        ))}
      </Picker>
    </Host>
  );
}
