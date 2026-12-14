import { useState } from "react";
import { TextInput, View } from "react-native";

import { t } from "../../../i18n/setup.ts";
import { useSession } from "../../../state/session.ts";
import { Text } from "../../../ui/primitives/Text.tsx";
import { layout } from "../../../ui/theme/tokens.ts";

interface IField {
  label: string;
  value: string | null;
  onChange: (value: string) => boolean;
}

export function Field(props: IField) {
  const { label, value, onChange } = props;
  const [draft, change] = useState<string | null>(null);

  return (
    <View style={{ paddingVertical: 9 }}>
      <Text kind="caption">{label}</Text>

      <TextInput
        accessibilityLabel={label}
        autoCorrect={false}
        autoCapitalize="none"
        value={draft ?? value ?? ""}
        onChangeText={change}
        onEndEditing={({ nativeEvent }) => {
          if (!onChange(nativeEvent.text)) useSession.getState().notify(t("controls.invalid"));

          change(null);
        }}
        style={layout.input}
      />
    </View>
  );
}
