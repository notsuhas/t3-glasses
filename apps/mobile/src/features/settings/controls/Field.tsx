import { TextInput, View } from "react-native";

import { useSettings } from "../../../state/preferences.ts";
import { Text } from "../../../ui/primitives/Text.tsx";
import { layout } from "../../../ui/theme/tokens.ts";

interface IField {
  label: string;
  name: string;
  initial: string;
}

export function Field(props: IField) {
  const { label, name, initial } = props;
  const { values, set } = useSettings();

  return (
    <View style={{ paddingVertical: 9 }}>
      <Text kind="caption">{label}</Text>

      <TextInput
        accessibilityLabel={label}
        autoCorrect={false}
        autoCapitalize="none"
        value={String(values[name] ?? initial)}
        onChangeText={(value) => set({ [name]: value })}
        style={layout.input}
      />
    </View>
  );
}
