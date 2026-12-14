import { View } from "react-native";

import type { TTranslate } from "../../i18n/keys.ts";
import { optionLabel, useTranslation } from "../../i18n/setup.ts";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";
import type { TStage } from "./turn/stage.ts";
import { deriveVoiceStatus } from "./turn/status.ts";

interface IStatus {
  stage: TStage;
  muted: boolean;
}

function statusLabel(t: TTranslate, stage: TStage, muted: boolean) {
  if (muted) return t("voice.micMuted");
  if (stage === "stopped") return t("voice.stopped");

  return optionLabel(stage);
}

export function Status(props: IStatus) {
  const { stage, muted } = props;
  const { t } = useTranslation();
  const { icon, size, tone } = deriveVoiceStatus(stage, muted);

  return (
    <View style={[layout.row, layout.center, { gap: 6 }]}>
      <Icon name={icon} size={size} color={colors[tone]} />

      <Text kind="caption" bold accessibilityLiveRegion="polite">
        {statusLabel(t, stage, muted)}
      </Text>
    </View>
  );
}
