import { router } from "expo-router";
import { useState } from "react";
import { Platform } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { localTime } from "../../../platform/clock.ts";
import { useSettings } from "../../../state/preferences.ts";
import { server } from "../../../state/preview/data.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { revisit, steps } from "../../onboarding/steps.ts";

function add() {
  router.push("/settings/add");
}

function token() {
  router.push("/settings/token");
}

export function Connection() {
  const { t } = useTranslation();

  const { address, host } = useSettings();
  const [tested, setTested] = useState("");

  return (
    <Page title={t("connection.connection")}>
      <Section title={t("connection.t3Servers")}>
        <Row
          label={host}
          icon="server.rack"
          selected
          detail={t("connection.addressConnectedVVersionLatency", {
            address,
            version: server.version,
            latency: server.latency,
          })}
          onPress={token}
        />

        <Row
          label={t("connection.studio")}
          icon="server.rack"
          detail={t("connection.offlineV096NoResponse")}
          onPress={add}
        />

        <Row
          label={t("connection.addServer")}
          icon="plus"
          detail={t("connection.scanAQRCodePasteALink")}
          onPress={add}
        />
      </Section>

      <Section title={host}>
        <Row
          label={t("connection.tokenPermissions")}
          icon="shield"
          detail={t("connection.expiresExpires", { expires: server.expires })}
          onPress={token}
        />

        <Row
          label={t("common.rePair")}
          icon="arrow.clockwise"
          detail={t(
            Platform.OS === "ios"
              ? "connection.replaceTheTokenOnThisIPhone"
              : "connection.replaceTheTokenOnThisIPhoneAndroid",
          )}
          onPress={add}
        />
      </Section>

      <Button
        label={t("connection.testConnection")}
        tone="soft"
        onPress={() => setTested(localTime())}
      />

      {!!tested && (
        <Text kind="caption" center>
          {t("connection.previewConnectedInLatencyAtTested", { latency: server.latency, tested })}
        </Text>
      )}

      <Section title={t("connection.repeatSetup")}>
        {steps.map((label, index) => (
          <Row key={label} label={label} onPress={() => revisit(index)} />
        ))}
      </Section>
    </Page>
  );
}
