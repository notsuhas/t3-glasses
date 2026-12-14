import { useState } from "react";
import { TextInput, View, type KeyboardTypeOptions } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";

interface IField {
  label: string;
  value: string | null;
  onChange: (value: string) => boolean;
  keyboardType?: KeyboardTypeOptions;
  invalidMessage?: string;
}

export function Field(props: IField) {
  const { label, value, onChange, keyboardType, invalidMessage } = props;
  const { t } = useTranslation();
  const [draft, change] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);

  return (
    <View style={{ paddingHorizontal: 16, paddingVertical: 10 }}>
      <Text kind="caption">{label}</Text>

      <TextInput
        accessibilityLabel={label}
        autoCorrect={false}
        autoCapitalize="none"
        keyboardType={keyboardType}
        value={draft ?? value ?? ""}
        onChangeText={(text) => {
          change(text);
          setInvalid(false);
        }}
        onEndEditing={({ nativeEvent }) => {
          if (nativeEvent.text === (value ?? "") || onChange(nativeEvent.text)) {
            change(null);
            setInvalid(false);

            return;
          }

          setInvalid(true);
        }}
        style={layout.input}
      />

      {invalid && (
        <Text accessibilityRole="alert" kind="caption" color={colors.red}>
          {invalidMessage ?? t("controls.invalid")}
        </Text>
      )}
    </View>
  );
}
