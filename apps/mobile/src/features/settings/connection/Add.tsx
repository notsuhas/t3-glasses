import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { TextInput, View } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { back } from "../../../ui/navigation/actions.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";
import { Section } from "../layout/Section.tsx";
import { pairMethod, pairingLink, type TPairMethod } from "./pairing/pairing-input.ts";
import { Scan } from "./pairing/Scan.tsx";
import { usePairing } from "./pairing/use-pairing.ts";
import { PairMethods } from "./PairMethods.tsx";
import { PairStatus } from "./PairStatus.tsx";

export function Add() {
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ method?: string }>();
  const [method, select] = useState(pairMethod(params.method));
  const [code, setCode] = useState("");
  const [link, setLink] = useState("");
  const [address, setAddress] = useState("");
  const { state, connect, reset } = usePairing();
  const manual = method === "url";
  const credential = manual ? code : link;
  const label = t(manual ? "connection.code" : "connection.pastePairingLink");
  const pending = state === "pairing";

  function pick(next: TPairMethod) {
    if (pending) return;

    select(next);
    reset();
  }

  if (state === "paired")
    return (
      <Page title={t("connection.addServer")}>
        <PairStatus tone="success" message={t("connection.serverPaired")} />

        <Button label={t("connection.pairingDone")} onPress={back} />
      </Page>
    );

  return (
    <Page title={t("connection.addServer")}>
      <PairMethods selected={method} disabled={pending} onSelect={pick} />

      {method === "qr" ? (
        <Scan enabled={state === "idle"} onScan={(value) => void connect(value, true)} />
      ) : (
        <Section title={t(manual ? "connection.manualConnection" : "connection.pairingLink")}>
          <View style={{ gap: 8, padding: 16 }}>
            {manual && (
              <TextInput
                accessibilityLabel={t("connection.serverURL")}
                placeholder={t("connection.serverURL")}
                placeholderTextColor={colors.sub}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!pending}
                keyboardType="url"
                style={layout.input}
                value={address}
                onChangeText={(text) => {
                  setAddress(text);
                  reset();
                }}
              />
            )}

            <TextInput
              accessibilityLabel={label}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              editable={!pending}
              value={credential}
              onChangeText={(text) => {
                if (manual) setCode(text);
                else setLink(text);

                reset();
              }}
              placeholder={label}
              placeholderTextColor={colors.sub}
              style={layout.input}
            />

            <Button
              disabled={!credential.trim() || (manual && !address.trim()) || pending}
              label={t("connection.connect")}
              onPress={() =>
                void connect(manual ? pairingLink(address, credential) : credential, false)
              }
            />
          </View>
        </Section>
      )}

      {pending && <PairStatus tone="progress" message={t("connection.pairingInProgress")} />}

      {(state === "invalid" || state === "failed") && (
        <PairStatus
          tone="error"
          message={t(
            state === "failed"
              ? "connection.pairFailed"
              : manual
                ? "connection.invalidManualPairing"
                : "connection.invalidPairingLink",
          )}
        />
      )}

      {method === "qr" && (state === "invalid" || state === "failed") && (
        <Button label={t("connection.scanAgain")} tone="soft" onPress={reset} />
      )}
    </Page>
  );
}
