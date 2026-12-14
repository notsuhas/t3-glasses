import { setItemAsync } from "expo-secure-store";
import { useRef, useState } from "react";
import { Platform, TextInput, View } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { haptics } from "../../../ui/motion/haptics.ts";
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

function providerFor(service: "gemini" | "openai") {
  return service === "gemini" ? "geminiLive" : "openAiRealtime";
}

function remember(service: ISecret["service"]) {
  const { settings, set } = useSettings.getState();
  const credentialId = secretKeys[service];

  if (service === "direct")
    return set("brain", { directModel: { ...settings.brain.directModel, credentialId } });

  const provider = providerFor(service);

  return set("realtime", { [provider]: { ...settings.realtime[provider], credentialId } });
}

export function Secret(props: ISecret) {
  const { service } = props;
  const { t } = useTranslation();
  const [key, change] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const busy = useRef(false);

  const configured = useSettings(({ settings }) =>
    service === "direct"
      ? Boolean(settings.brain.directModel.credentialId)
      : Boolean(settings.realtime[providerFor(service)].credentialId),
  );

  async function save() {
    if (!key.trim() || busy.current) return;

    busy.current = true;
    setStatus("saving");

    try {
      await setItemAsync(secretKeys[service], key.trim());

      if (remember(service)) {
        change("");
        setStatus("saved");
        haptics.runFinished();

        return;
      }
    } catch {
      // Keep the draft available for retry.
    } finally {
      busy.current = false;
    }

    setStatus("failed");
    haptics.runFailed();
  }

  return (
    <View style={{ paddingHorizontal: 16, paddingVertical: 10 }}>
      <Text kind="caption">{t("common.apiKey")}</Text>

      <View style={layout.row}>
        <TextInput
          secureTextEntry
          accessibilityLabel={t("common.apiKey")}
          autoCapitalize="none"
          autoCorrect={false}
          editable={status !== "saving"}
          placeholder={t(configured ? "settings.replaceSavedKey" : "controls.enterANewKey")}
          placeholderTextColor={colors.sub}
          style={[layout.input, layout.grow]}
          value={key}
          onChangeText={(next) => {
            change(next);
            setStatus("idle");
          }}
        />

        <Button
          disabled={!key.trim() || status === "saving"}
          label={t(status === "saving" ? "settings.savingKey" : "controls.saveKey")}
          tone="link"
          onPress={() => void save()}
        />
      </View>

      {status === "failed" && (
        <Text accessibilityRole="alert" kind="caption" color={colors.red}>
          {t("controls.couldntSaveThisKey")}
        </Text>
      )}

      {status === "saved" && (
        <Text accessibilityRole="alert" kind="caption">
          {t("controls.keySaved", { context: Platform.OS })}
        </Text>
      )}
    </View>
  );
}
