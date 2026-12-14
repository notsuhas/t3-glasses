import { router } from "expo-router";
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

const enter = FadeInDown.duration(motion.ENTER)
  .easing(motion.EASE_OUT)
  .withInitialValues({ opacity: 0, translateY: 12 });

const fade = FadeIn.duration(motion.ENTER).easing(motion.EASE_OUT);
const exit = FadeOut.duration(motion.EXIT).easing(motion.EASE_OUT);
const resize = LinearTransition.duration(motion.SMALL).easing(motion.EASE_OUT);

export const RequestCard = memo(function RequestCard(props: ICard) {
  const { thread } = props;
  const { t } = useTranslation();
  const reduced = useReduced();
  const { response, respond } = useRespond(thread);
  const sending = typeof response === "object";

  useEffect(() => {
    haptics.approvalNeeded();
  }, [thread.id, thread.request?.id]);

  function confirm() {
    router.push({
      pathname: "/approval",
      params: { id: thread.id, requestId: thread.request?.id },
    });
  }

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

          <View style={layout.row}>
            <View style={layout.grow}>
              <Button
                tone="soft"
                disabled={sending}
                label={t(sending ? "approvals.sending" : "common.deny")}
                onPress={() => void respond("deny")}
              />
            </View>
            <View style={layout.grow}>
              <Button disabled={sending} label={t("common.approve")} onPress={confirm} />
            </View>
          </View>

          <Button
            tone="link"
            disabled={sending}
            label={t(thread.request ? "approvals.session" : "common.alwaysForThisThread")}
            onPress={confirm}
          />
        </>
      )}
    </Animated.View>
  );
});
