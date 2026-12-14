import { useLocalSearchParams } from "expo-router";
import Animated, { LinearTransition } from "react-native-reanimated";

import { optionLabel, useTranslation } from "../../../i18n/setup.ts";
import { useThread } from "../../../state/threads.ts";
import { motion } from "../../../ui/motion/tokens.ts";
import { useReduced } from "../../../ui/motion/use-reduced.ts";
import { back } from "../../../ui/navigation/actions.ts";
import { Sheet } from "../../../ui/navigation/Sheet.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { layout } from "../../../ui/theme/tokens.ts";
import { Outcome } from "../Outcome.tsx";
import { useRespond } from "../respond.ts";
import { Choices } from "./Choices.tsx";

const resize = LinearTransition.duration(motion.SMALL).easing(motion.EASE_OUT);

function usePendingThread() {
  const { id, requestId } = useLocalSearchParams<{ id: string; requestId?: string }>();
  const thread = useThread(id);

  return thread?.status === "needsApproval" && thread.request?.id === requestId
    ? thread
    : undefined;
}

export function Approval() {
  const { t } = useTranslation();
  const reduced = useReduced();
  const pending = usePendingThread();
  const { response, respond } = useRespond(pending);
  const sending = typeof response === "object" ? response.sending : undefined;
  const answered = response === "approved" || response === "denied";

  if (!pending && !answered && !sending)
    return (
      <Sheet title={t("approvals.requestClosed")}>
        <Text>{t("approvals.thisRequestIsNoLongerPending")}</Text>
      </Sheet>
    );

  const asking = !answered && pending;

  return (
    <Sheet
      title={
        asking
          ? t("approvals.allowProvider", { provider: optionLabel(asking.provider) })
          : t("brain.approvals")
      }
    >
      <Animated.View {...(reduced ? {} : { layout: resize })} style={layout.stack}>
        {asking ? (
          <Choices
            thread={asking}
            failed={response === "failed"}
            sending={sending}
            respond={respond}
          />
        ) : (
          <>
            <Outcome response={answered ? response : "sending"} />
            {answered && <Button label={t("common.done")} onPress={back} />}
          </>
        )}
      </Animated.View>
    </Sheet>
  );
}
