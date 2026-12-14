import Animated, { FadeOut } from "react-native-reanimated";

import type { TTranslate } from "../../../i18n/keys.ts";
import { useTranslation } from "../../../i18n/setup.ts";
import { motion } from "../../../ui/motion/tokens.ts";
import { Button } from "../../../ui/primitives/Button.tsx";
import { layout } from "../../../ui/theme/tokens.ts";
import type { IThread } from "../../thread/model.ts";
import { Outcome } from "../Outcome.tsx";
import { Prompt } from "../Prompt.tsx";
import type { useRespond } from "../respond.ts";

type TRespond = ReturnType<typeof useRespond>;

type TDecision = Parameters<TRespond["respond"]>[0];

type TKey = Parameters<TTranslate>[0];

interface IChoices {
  thread: IThread;
  failed: boolean;
  sending: TDecision | undefined;
  respond: TRespond["respond"];
}

const exit = FadeOut.duration(motion.EXIT).easing(motion.EASE_OUT);

export function Choices(props: IChoices) {
  const { thread, failed, sending, respond } = props;
  const { t } = useTranslation();

  const label = (decision: TDecision, idle: TKey) =>
    t(sending === decision ? "approvals.sending" : idle);

  return (
    <Animated.View exiting={exit} style={layout.stack}>
      <Prompt thread={thread} />
      {failed && <Outcome response="failed" />}

      <Button
        disabled={!!sending}
        label={label("approve", "common.approve")}
        onPress={() => void respond("approve")}
      />
      <Button
        disabled={!!sending}
        label={label(
          "alwaysForThisThread",
          thread.request ? "approvals.session" : "common.alwaysForThisThread",
        )}
        tone="soft"
        onPress={() => void respond("alwaysForThisThread")}
      />
      <Button
        disabled={!!sending}
        label={label("deny", "common.deny")}
        tone="danger"
        onPress={() => void respond("deny")}
      />
    </Animated.View>
  );
}
