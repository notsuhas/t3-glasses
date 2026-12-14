import { router, useLocalSearchParams } from "expo-router";

import { useTranslation } from "../../../i18n/setup.ts";
import { useThread } from "../../../state/threads.ts";
import { Sheet } from "../../../ui/navigation/Sheet.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";

export function Actions() {
  const { t } = useTranslation();

  const { id } = useLocalSearchParams<{ id: string }>();
  const thread = useThread(id);

  return (
    <Sheet title={thread?.title ?? t("thread.actions")}>
      {!thread ? (
        <Text>{t("thread.threadUnavailable")}</Text>
      ) : (
        <Section>
          <Row
            icon="sparkles"
            label={t("common.agentModel")}
            onPress={() => router.replace({ pathname: "/picker", params: { id } })}
          />

          {thread.status === "needsApproval" && (
            <Row
              icon="shield"
              label={t("brain.approvals")}
              onPress={() =>
                router.replace({
                  pathname: "/approval",
                  params: { id: thread.id, requestId: thread.request?.id },
                })
              }
            />
          )}

          {thread.status === "running" && (
            <Row
              icon="xmark"
              label={t("thread.cancelRun")}
              onPress={() => router.replace({ pathname: "/cancel", params: { id } })}
            />
          )}

          <Row
            icon="gearshape"
            label={t("common.settings")}
            onPress={() => router.replace("/settings")}
          />
        </Section>
      )}
    </Sheet>
  );
}
