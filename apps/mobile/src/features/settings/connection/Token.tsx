import { router } from "expo-router";
import { Platform } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { useServer } from "../../../state/t3/server.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Server } from "./Server.tsx";

export function Token() {
  const { t } = useTranslation();
  const { expires, scopes } = useServer();

  return (
    <Page title={t("connection.tokenPermissions")}>
      <Server />

      <Section title={t("connection.allowedOnThisPhone", { context: Platform.OS })}>
        <Row
          icon="bubble.left"
          label={t("connection.readThreads")}
          detail={t("connection.searchProjectsAndOpenPastConversations")}
          selected={scopes.includes("orchestration:read")}
        />

        <Row
          icon="terminal"
          label={t("connection.runAgents")}
          detail={t("connection.startSteerAndCancelYourRuns")}
          selected={scopes.includes("orchestration:operate")}
        />

        <Row
          icon="shield"
          label={t("connection.answerApprovals")}
          detail={t("connection.approveOrDeclineRequestsFromT3")}
          selected={scopes.includes("orchestration:operate")}
        />
      </Section>

      <Section title={t("connection.token")} note={t("connection.toChangeAccessPairAgainWithA")}>
        <Row label={t("connection.expires")} value={expires} />
      </Section>

      <Button
        label={t("connection.rePairThisPhone", { context: Platform.OS })}
        tone="soft"
        onPress={() => router.push("/settings/add")}
      />
    </Page>
  );
}
