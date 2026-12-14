import { useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { useTranslation } from "../../../i18n/setup.ts";
import { back } from "../../../ui/navigation/actions.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { PairFields } from "./pairing/PairFields.tsx";
import { pairMethod, type TPairMethod } from "./pairing/pairing-input.ts";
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
  const pending = state === "pairing";

  const errorMessage = {
    invalid: t(manual ? "connection.invalidManualPairing" : "connection.invalidPairingLink"),
    failed: t("connection.pairFailed"),
    idle: undefined,
    pairing: undefined,
    paired: undefined,
  }[state];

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
        <PairFields
          manual={manual}
          pending={pending}
          address={address}
          credential={credential}
          setAddress={(text) => {
            setAddress(text);
            reset();
          }}
          setCredential={(text) => {
            if (manual) setCode(text);
            else setLink(text);

            reset();
          }}
          onSubmit={(value) => void connect(value, false)}
        />
      )}

      {pending && <PairStatus tone="progress" message={t("connection.pairingInProgress")} />}

      {errorMessage && <PairStatus tone="error" message={errorMessage} />}

      {method === "qr" && errorMessage && (
        <Button label={t("connection.scanAgain")} tone="soft" onPress={reset} />
      )}
    </Page>
  );
}
