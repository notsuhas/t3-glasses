import { View } from "react-native";
import Animated, { FadeOut } from "react-native-reanimated";

import { useTranslation } from "../../../i18n/setup.ts";
import { fadeIn } from "../../../ui/motion/presets.ts";
import { motion } from "../../../ui/motion/tokens.ts";
import { Button } from "../../../ui/primitives/Button.tsx";
import { layout } from "../../../ui/theme/tokens.ts";
import { Stop } from "../../voice/controls/Stop.tsx";

interface IReadAloud {
  speaking: boolean;
  read: () => void;
  stop: () => void;
}

const exit = FadeOut.duration(motion.EXIT).easing(motion.EASE_OUT);

export function ReadAloud(props: IReadAloud) {
  const { speaking, read, stop } = props;
  const { t } = useTranslation();

  return (
    <View style={layout.center}>
      <Animated.View key={speaking ? "stop" : "read"} entering={fadeIn} exiting={exit}>
        {speaking ? (
          <Stop onPress={stop} />
        ) : (
          <Button tone="soft" icon="speaker.wave.2" label={t("search.read")} onPress={read} />
        )}
      </Animated.View>
    </View>
  );
}
