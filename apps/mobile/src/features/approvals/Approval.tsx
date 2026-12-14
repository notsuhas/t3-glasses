import { useLocalSearchParams } from "expo-router";
import Animated, { FadeOut, LinearTransition } from "react-native-reanimated";

import { optionLabel, useTranslation } from "../../i18n/setup.ts";
import { useThread } from "../../state/threads.ts";
import { motion } from "../../ui/motion/tokens.ts";
import { useReduced } from "../../ui/motion/use-reduced.ts";
import { back } from "../../ui/navigation/actions.ts";
import { Sheet } from "../../ui/navigation/Sheet.tsx";
import { Button } from "../../ui/primitives/Button.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { layout } from "../../ui/theme/tokens.ts";
import { Outcome } from "./Outcome.tsx";
import { Prompt } from "./Prompt.tsx";
import { useRespond } from "./respond.ts";

const exit = FadeOut.duration(motion.EXIT).easing(motion.EASE_OUT);
const resize = LinearTransition.duration(motion.SMALL).easing(motion.EASE_OUT);

export function Approval() {
  const { t } = useTranslation();
  const reduced = useReduced();
  const { id, requestId } = useLocalSearchParams<{ id: string; requestId?: string }>();
  const thread = useThread(id);
  const pending = thread?.status === "needsApproval" && thread.request?.id === requestId;
  const { response, respond } = useRespond(pending ? thread : undefined);
  const sending = typeof response === "object" ? response.sending : undefined;
  const answered = response === "approved" || response === "denied";

  if (!pending && !answered && !sending)
    return (
      <Sheet title={t("approvals.requestClosed")}>
        <Text>{t("approvals.thisRequestIsNoLongerPending")}</Text>
      </Sheet>
    );

  return (
    <Sheet
      title={
        pending && !answered
          ? t("approvals.allowProvider", { provider: optionLabel(thread.provider) })
          : t("brain.approvals")
      }
    >
      <Animated.View {...(reduced ? {} : { layout: resize })} style={layout.stack}>
        {answered || !pending ? (
          <>
            <Outcome response={answered ? response : "sending"} />
            {answered && <Button label={t("common.done")} onPress={back} />}
          </>
        ) : (
          <Animated.View exiting={exit} style={layout.stack}>
            <Prompt thread={thread} />
            {response === "failed" && <Outcome response={response} />}

            <Button
              disabled={!!sending}
              label={t(sending === "approve" ? "approvals.sending" : "common.approve")}
              onPress={() => void respond("approve")}
            />
            <Button
              disabled={!!sending}
              label={t(
                sending === "alwaysForThisThread"
                  ? "approvals.sending"
                  : thread.request
                    ? "approvals.session"
                    : "common.alwaysForThisThread",
              )}
              tone="soft"
              onPress={() => void respond("alwaysForThisThread")}
            />
            <Button
              disabled={!!sending}
              label={t(sending === "deny" ? "approvals.sending" : "common.deny")}
              tone="danger"
              onPress={() => void respond("deny")}
            />
          </Animated.View>
        )}
      </Animated.View>
    </Sheet>
  );
}
