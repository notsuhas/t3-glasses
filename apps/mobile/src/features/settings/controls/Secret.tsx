import { setItemAsync } from "expo-secure-store";
import { useState } from "react";
import { Platform, TextInput, View } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { useSession } from "../../../state/session.ts";
import { Button } from "../../../ui/primitives/Button.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";

export const secretKeys = {
  direct: "app.direct",
  gemini: "app.gemini",
  openai: "app.openai",
};

interface ISecret {
  service: keyof typeof secretKeys;
}

export function Secret(props: ISecret) {
  const { t } = useTranslation();

  const { service } = props;
  const [key, change] = useState("");

  const notify = useSession((state) => state.notify);

  async function save() {
    try {
      await setItemAsync(secretKeys[service], key);

      const { settings, set } = useSettings.getState();
      const credentialId = secretKeys[service];

      if (service === "direct")
        set("brain", { directModel: { ...settings.brain.directModel, credentialId } });
      else {
        const provider = service === "gemini" ? "geminiLive" : "openAiRealtime";

        set("realtime", { [provider]: { ...settings.realtime[provider], credentialId } });
      }

      change("");

      notify(t("controls.keySaved", { context: Platform.OS }));
    } catch {
      notify(t("controls.couldntSaveThisKey"));
    }
  }

  return (
    <View style={{ paddingVertical: 10 }}>
      <Text kind="caption">{t("common.apiKey")}</Text>

      <View style={layout.row}>
        <TextInput
          secureTextEntry
          accessibilityLabel={t("common.apiKey")}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder={t("controls.enterANewKey")}
          placeholderTextColor={colors.sub}
          style={[layout.input, layout.grow]}
          value={key}
          onChangeText={change}
        />

        {!!key && (
          <Button
            label={t("controls.saveKey")}
            tone="link"
            onPress={() => {
              void save();
            }}
          />
        )}
      </View>
    </View>
  );
}
