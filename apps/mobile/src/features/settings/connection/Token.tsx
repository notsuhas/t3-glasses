import { router } from "expo-router";
import { Platform } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { server } from "../../../state/preview/data.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Server } from "./Server.tsx";

export function Token() {
  const { t } = useTranslation();

  return (
    <Page title={t("connection.tokenPermissions")}>
      <Server />

      <Section
        title={t(
          Platform.OS === "ios"
            ? "connection.allowedOnThisIPhone"
            : "connection.allowedOnThisIPhoneAndroid",
        )}
      >
        <Row
          icon="bubble.left"
          label={t("connection.readThreads")}
          detail={t("connection.searchProjectsAndOpenPastConversations")}
          selected
        />

        <Row
          icon="terminal"
          label={t("connection.runAgents")}
          detail={t("connection.startSteerAndCancelYourRuns")}
          selected
        />

        <Row
          icon="shield"
          label={t("connection.answerApprovals")}
          detail={t("connection.approveOrDeclineRequestsFromT3")}
          selected
        />
      </Section>

      <Section title={t("connection.token")} note={t("connection.toChangeAccessPairAgainWithA")}>
        <Row label={t("connection.issued")} value={server.issued} />

        <Row label={t("connection.expires")} value={server.expires} />
      </Section>

      <Button
        label={t(
          Platform.OS === "ios"
            ? "connection.rePairThisIPhone"
            : "connection.rePairThisIPhoneAndroid",
        )}
        tone="soft"
        onPress={() => router.push("/settings/add")}
      />
    </Page>
  );
}
