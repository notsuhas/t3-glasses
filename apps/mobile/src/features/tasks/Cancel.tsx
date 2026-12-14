import { useLocalSearchParams } from "expo-router";

import { optionLabel, useTranslation } from "../../i18n/setup.ts";
import { notifyError } from "../../state/streams/announce.ts";
import { useT3 } from "../../state/t3/context.ts";
import { saveThread, useThread } from "../../state/threads.ts";
import { back } from "../../ui/navigation/actions.ts";
import { Sheet } from "../../ui/navigation/Sheet.tsx";
import { Button } from "../../ui/primitives/Button.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { finish } from "../thread/model.ts";

export function Cancel() {
  const { t } = useTranslation();

  const { id } = useLocalSearchParams<{ id: string }>();
  const thread = useThread(id);

  const { api } = useT3();

  function cancel() {
    if (api && thread?.runId) {
      void api.interruptRun({ threadId: id, runId: thread.runId }).then(back).catch(notifyError);

      return;
    }

    if (thread?.status === "running")
      saveThread(finish(thread, "cancelled", t("tasks.runCancelledChangesAlreadyMadeAreStill")));

    back();
  }

  return (
    <Sheet>
      <Text kind="heading" center>
        {t("tasks.cancelTitle", { title: thread?.title })}
      </Text>

      <Text center>
        {t("tasks.providerWillStopWorkingInProjectChanges", {
          provider: optionLabel(thread?.provider ?? ""),
          project: thread?.project,
        })}
      </Text>

      <Button label={t("tasks.cancelRun")} tone="danger" onPress={cancel} />

      <Button label={t("tasks.keepRunning")} tone="soft" onPress={back} />
    </Sheet>
  );
}
