import { memo, useEffect } from "react";
import { View } from "react-native";
import Animated, { FadeIn, FadeInDown, FadeOut, LinearTransition } from "react-native-reanimated";

import { optionLabel, useTranslation } from "../../i18n/setup.ts";
import { haptics } from "../../ui/motion/haptics.ts";
import { motion } from "../../ui/motion/tokens.ts";
import { useReduced } from "../../ui/motion/use-reduced.ts";
import { Button } from "../../ui/primitives/Button.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";
import type { IThread } from "../thread/model.ts";
import { Outcome } from "./Outcome.tsx";
import { Prompt } from "./Prompt.tsx";
import { useRespond } from "./respond.ts";

interface ICard {
  thread: IThread;
}

type TDecision = NonNullable<IThread["decision"]>;

interface IDecisions {
  sending: TDecision | undefined;
  session: "approvals.session" | "common.alwaysForThisThread";
  respond: (decision: TDecision) => Promise<void>;
}

const enter = FadeInDown.duration(motion.ENTER)
  .easing(motion.EASE_OUT)
  .withInitialValues({ opacity: 0, translateY: 12 });

const fade = FadeIn.duration(motion.ENTER).easing(motion.EASE_OUT);
const exit = FadeOut.duration(motion.EXIT).easing(motion.EASE_OUT);
const resize = LinearTransition.duration(motion.SMALL).easing(motion.EASE_OUT);

function Decisions(props: IDecisions) {
  const { sending, session, respond } = props;
  const { t } = useTranslation();
  const busy = !!sending;

  function label(decision: TDecision, idle: Parameters<typeof t>[0]) {
    return t(sending === decision ? "approvals.sending" : idle);
  }

  return (
    <>
      <View style={layout.row}>
        <View style={layout.grow}>
          <Button
            tone="soft"
            disabled={busy}
            label={label("deny", "common.deny")}
            onPress={() => void respond("deny")}
          />
        </View>

        <View style={layout.grow}>
          <Button
            disabled={busy}
            label={label("approve", "common.approve")}
            onPress={() => void respond("approve")}
          />
        </View>
      </View>

      <Button
        tone="link"
        disabled={busy}
        label={label("alwaysForThisThread", session)}
        onPress={() => void respond("alwaysForThisThread")}
      />
    </>
  );
}

export const RequestCard = memo(function RequestCard(props: ICard) {
  const { thread } = props;
  const { t } = useTranslation();
  const reduced = useReduced();
  const { response, respond } = useRespond(thread);
  const sending = typeof response === "object" ? response.sending : undefined;
  const session = thread.request ? "approvals.session" : "common.alwaysForThisThread";

  useEffect(() => {
    haptics.approvalNeeded();
  }, [thread.id, thread.request?.id]);

  return (
    <Animated.View
      entering={reduced ? fade : enter}
      exiting={exit}
      {...(reduced ? {} : { layout: resize })}
      style={layout.panel}
    >
      {response === "denied" || response === "approved" ? (
        <Outcome response={response} />
      ) : (
        <>
          <View style={layout.row}>
            <Icon name="shield" color={colors.blue} />
            <Text kind="section" style={layout.grow} accessibilityRole="header">
              {t("approvals.allowProvider", { provider: optionLabel(thread.provider) })}
            </Text>
          </View>

          <Prompt thread={thread} />
          {response === "failed" && <Outcome response={response} />}

          <Decisions sending={sending} session={session} respond={respond} />
        </>
      )}
    </Animated.View>
  );
});
