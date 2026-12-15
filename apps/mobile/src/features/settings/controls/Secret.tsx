import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { TextInput, View } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { hasSecret, saveSecret, type TSecret } from "../../../state/secrets.ts";
import { haptics } from "../../../ui/motion/haptics.ts";
import { Button } from "../../../ui/primitives/Button.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";

interface ISecret {
  name: TSecret;
}

export function Secret(props: ISecret) {
  const { name } = props;
  const { t } = useTranslation();
  const [draft, change] = useState("");
  const saved = useQuery({ queryKey: ["secret", name], queryFn: () => hasSecret(name) });

  const save = useMutation({
    mutationFn: (value: string) => saveSecret(name, value),
    onSuccess: () => {
      change("");
      haptics.runFinished();
      void saved.refetch();
    },
    onError: () => haptics.runFailed(),
  });

  const key = draft.trim();

  return (
    <View style={{ paddingHorizontal: 16, paddingVertical: 10 }}>
      <Text kind="caption">{t("controls.apiKey")}</Text>

      <View style={layout.row}>
        <TextInput
          secureTextEntry
          accessibilityLabel={t("controls.apiKey")}
          autoCapitalize="none"
          autoCorrect={false}
          editable={!save.isPending}
          placeholder={t(saved.data ? "controls.keySaved" : "controls.pasteKey")}
          placeholderTextColor={colors.sub}
          style={[layout.input, layout.grow]}
          value={draft}
          onChangeText={change}
        />

        <Button
          disabled={!key || save.isPending}
          label={t("common.save")}
          tone="link"
          onPress={() => save.mutate(key)}
        />
      </View>

      {save.isError && (
        <Text accessibilityRole="alert" kind="caption" color={colors.red}>
          {t("controls.keyNotSaved")}
        </Text>
      )}
    </View>
  );
}
