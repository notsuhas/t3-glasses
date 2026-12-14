import { useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { TextInput } from "react-native";

import { t } from "../../../i18n/setup.ts";
import { pair } from "../../../state/t3/pair.ts";
import { back } from "../../../ui/navigation/actions.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { layout, colors } from "../../../ui/theme/tokens.ts";
import { PairMethods } from "./PairMethods.tsx";
import { Scan } from "./Scan.tsx";

function pairingInput(manual: boolean, address: string, link: string) {
  return {
    heading: t(manual ? "connection.manualConnection" : "connection.pairingLink"),
    label: t(manual ? "connection.code" : "connection.pastePairingLink"),
    credential: manual ? address.trim() + "#token=" + encodeURIComponent(link.trim()) : link,
  };
}

export function Add() {
  const params = useLocalSearchParams<{ method?: string }>();
  const [method, select] = useState(params.method ?? "link");
  const [link, change] = useState("");
  const [address, edit] = useState("");
  const [pending, wait] = useState(false);
  const [error, fail] = useState(false);
  const busy = useRef(false);
  const manual = method === "url";
  const { heading, label, credential } = pairingInput(manual, address, link);

  async function connect(value: string) {
    if (busy.current) return;

    busy.current = true;
    wait(true);
    fail(false);

    try {
      await pair(value);
      back();
    } catch {
      busy.current = false;
      wait(false);
      fail(true);
    }
  }

  return (
    <Page title={t("connection.addServer")}>
      <PairMethods
        onSelect={(next) => {
          select(next);
          fail(false);
          change("");
        }}
      />
      {method === "qr" ? (
        <Scan
          enabled={!error && !pending}
          onScan={(value) => {
            void connect(value);
          }}
        />
      ) : (
        <Section title={heading}>
          {manual && (
            <TextInput
              accessibilityLabel={t("connection.serverURL")}
              placeholder={t("connection.serverURL")}
              placeholderTextColor={colors.sub}
              autoCapitalize="none"
              autoCorrect={false}
              style={layout.input}
              value={address}
              onChangeText={edit}
            />
          )}
          <TextInput
            accessibilityLabel={label}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            value={link}
            onChangeText={change}
            placeholder={label}
            placeholderTextColor={colors.sub}
            style={layout.input}
          />
          <Button
            disabled={!link || pending}
            label={t("connection.connect")}
            onPress={() => {
              void connect(credential);
            }}
          />
        </Section>
      )}
      {error && <Text color={colors.red}>{t("connection.pairFailed")}</Text>}
    </Page>
  );
}
