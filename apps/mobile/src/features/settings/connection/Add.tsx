import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Platform } from "react-native";
import { TextInput, View } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { back } from "../../../ui/navigation/actions.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { Icon } from "../../../ui/primitives/Icon.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";
import { PairMethods } from "./PairMethods.tsx";

function origin(input: string) {
  try {
    const url = new URL(input);

    if (url.protocol === "https:" || url.protocol === "http:") return url.origin;
  } catch {
    return undefined;
  }

  return undefined;
}

export function Add() {
  const { t } = useTranslation();

  const params = useLocalSearchParams<{ method?: string }>();
  const { address, host, update } = useSettings();
  const [method, select] = useState(params.method ?? "url");

  const [url, change] = useState(address);

  const [name, rename] = useState(host);

  const [link, paste] = useState("");

  const source = origin(method === "link" ? link : method === "qr" ? address : url);

  function connect() {
    if (!source) return;

    update({ address: source, host: name.trim() || source });

    back();
  }

  return (
    <Page title={t("connection.addServer")}>
      <PairMethods onSelect={select} />

      {method === "qr" && (
        <View style={[layout.center, layout.stack]}>
          <Icon name="qrcode.viewfinder" size={102} color={colors.blue} />

          <Text kind="caption">{t("connection.previewQRHost", { host })}</Text>
        </View>
      )}

      <Section
        title={method === "link" ? t("connection.pairingLink") : t("connection.manualConnection")}
        note={t("connection.previewOnlyNoTokenIsSavedOr")}
      >
        {method === "link" ? (
          <TextInput
            accessibilityLabel={t("connection.pairingLink")}
            style={layout.input}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            value={link}
            placeholder={t("connection.pastePairingLink")}
            placeholderTextColor={colors.sub}
            onChangeText={paste}
          />
        ) : (
          <View style={{ paddingVertical: 10 }}>
            <Text kind="caption">{t("connection.serverURL")}</Text>

            <TextInput
              accessibilityLabel={t("connection.serverURL")}
              editable={method !== "qr"}
              style={layout.input}
              autoCapitalize="none"
              autoCorrect={false}
              value={url}
              onChangeText={change}
            />
          </View>
        )}

        <View style={{ paddingVertical: 10 }}>
          <Text kind="caption">
            {t(
              Platform.OS === "ios"
                ? "connection.nameOnThisIPhone"
                : "connection.nameOnThisIPhoneAndroid",
            )}
          </Text>

          <TextInput
            accessibilityLabel={t("common.serverName")}
            style={layout.input}
            value={name}
            onChangeText={rename}
          />
        </View>
      </Section>

      <Button label={t("connection.connect")} disabled={!source} onPress={connect} />

      <Text kind="caption" center>
        {t("connection.approveThePairingRequestInT3Code")}
      </Text>
    </Page>
  );
}
