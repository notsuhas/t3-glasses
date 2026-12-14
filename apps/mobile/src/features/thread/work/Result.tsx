import { useState } from "react";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { useTranslation } from "../../../i18n/setup.ts";
import { loginChanges } from "../../../state/demo/data.ts";
import { motion } from "../../../ui/motion/tokens.ts";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { layout } from "../../../ui/theme/tokens.ts";
import type { IThread } from "../model.ts";
import { resize } from "../motion.ts";
import { Progress } from "./Progress.tsx";
import { Work } from "./Work.tsx";

interface IResult {
  thread: IThread;
}

const appear = FadeIn.duration(motion.ENTER).easing(motion.EASE_OUT);
const leave = FadeOut.duration(motion.EXIT).easing(motion.EASE_OUT);

export function Result(props: IResult) {
  const { thread } = props;
  const { t } = useTranslation();

  const running = thread.status === "running";
  const login = thread.id === "login" && (running || thread.status === "done");
  const [wasRunning] = useState(running);

  if (thread.id === "look" && !running)
    return (
      <Animated.View style={layout.panel}>
        <Row
          compact
          icon="doc"
          label={t("thread.loginscreenTsx")}
          detail={t("thread.mobileAppLine84")}
        />
      </Animated.View>
    );

  return (
    <Animated.View layout={resize} style={layout.stack}>
      {running && (
        <Animated.View exiting={leave}>
          <Progress thread={thread} />
        </Animated.View>
      )}

      {!running && login && (
        <Animated.View {...(wasRunning && { entering: appear })} style={layout.stack}>
          <Text kind="section">{t("thread.whatChanged")}</Text>

          <Text kind="reply">{loginChanges}</Text>
        </Animated.View>
      )}

      <Animated.View layout={resize}>
        <Work key={thread.status} thread={thread} login={login} />
      </Animated.View>
    </Animated.View>
  );
}
