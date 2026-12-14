import { Platform, View } from "react-native";
import type { SharedValue } from "react-native-reanimated";

import type { TTranslate } from "../../../i18n/keys.ts";
import { useTranslation } from "../../../i18n/setup.ts";
import { useDevice } from "../../../state/native/device.ts";
import { useSettings } from "../../../state/preferences.ts";
import { Group } from "../../../ui/glass/Group.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { layout } from "../../../ui/theme/tokens.ts";
import type { TStage } from "../turn/stage.ts";
import { Again } from "./Again.tsx";
import { LookButton } from "./LookButton.tsx";
import { MicButton } from "./MicButton.tsx";
import { Stop } from "./Stop.tsx";

interface IControls {
  stage: TStage;
  muted: boolean;
  level: SharedValue<number>;
  looking: boolean;
  listen: () => void;
  stop: () => void;
  mute: () => void;
  look: () => void;
}

type TSource = ReturnType<typeof useDevice.getState>["source"];

function inputLabel(t: TTranslate, demo: boolean, source: TSource) {
  if (demo) return t("voice.demoSession");
  if (source === "glasses") return t("voice.usingYourGlassesMic");
  if (source === "phone") return t("voice.usingYourPhoneMic", { context: Platform.OS });

  return null;
}

export function Controls(props: IControls) {
  const { stage, muted, level, looking, listen, stop, mute, look } = props;
  const { t } = useTranslation();
  const source = useDevice((state) => state.source);
  const demo = useSettings((state) => state.demo);

  if (stage === "dispatched" || stage === "stopped") {
    return <Again stopped={stage === "stopped"} listen={listen} />;
  }

  const listening = stage === "listening";
  const hint = muted ? t("voice.micMuted") : listening && inputLabel(t, demo, source);

  return (
    <View style={[layout.pad, { gap: 14 }]}>
      {hint && (
        <Text center kind="caption">
          {hint}
        </Text>
      )}

      <Group style={[layout.row, layout.center, { gap: 14 }]}>
        <MicButton muted={muted} listening={listening} level={level} mute={mute} />

        <Stop onPress={stop} />

        <LookButton looking={looking} look={look} />
      </Group>
    </View>
  );
}
