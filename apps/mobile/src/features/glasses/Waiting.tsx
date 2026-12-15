import Animated, { FadeIn, FadeOut, LinearTransition } from "react-native-reanimated";

import type { TTranslate } from "../../i18n/keys.ts";
import { useTranslation } from "../../i18n/setup.ts";
import { motion } from "../../ui/motion/tokens.ts";
import { useReduced } from "../../ui/motion/use-reduced.ts";
import { Button } from "../../ui/primitives/Button.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { layout } from "../../ui/theme/tokens.ts";
import type { deriveStatus } from "./status.ts";

type TWaitingStatus = Exclude<ReturnType<typeof deriveStatus>["status"], "connected">;

type TActionStatus = Exclude<TWaitingStatus, "connecting" | "pairing">;

interface IWaiting {
  status: TWaitingStatus;
  pair: () => void;
  settings: () => void;
}

const copy = {
  connecting: "glasses.connectingDetail",
  pairing: "glasses.pairingDetail",
  disconnected: "glasses.disconnectedDetail",
  unpaired: "glasses.pairingIntro",
  unavailable: "glasses.pairingIntro",
} satisfies Record<TWaitingStatus, Parameters<TTranslate>[0]>;

const action = {
  disconnected: "glasses.glassesSettings",
  unpaired: "glasses.connectGlasses",
  unavailable: "glasses.connectGlasses",
} satisfies Record<TActionStatus, Parameters<TTranslate>[0]>;

const actionable = (status: TWaitingStatus): status is TActionStatus => status in action;

const fadeIn = FadeIn.duration(motion.SMALL);
const fadeOut = FadeOut.duration(motion.EXIT);
const settle = LinearTransition.duration(motion.SMALL).easing(motion.EASE_OUT);

export function Waiting(props: IWaiting) {
  const { status, pair, settings } = props;
  const { t } = useTranslation();
  const reduced = useReduced();

  return (
    <Animated.View
      {...(reduced ? {} : { layout: settle })}
      entering={fadeIn}
      exiting={fadeOut}
      style={[layout.panel, { gap: 12 }]}
    >
      <Text kind="caption" center>
        {t(copy[status])}
      </Text>

      {actionable(status) && (
        <Button label={t(action[status])} onPress={status === "disconnected" ? settings : pair} />
      )}
    </Animated.View>
  );
}
