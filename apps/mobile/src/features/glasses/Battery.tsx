import type { SFSymbol } from "expo-symbols";
import { View } from "react-native";

import { useTranslation } from "../../i18n/setup.ts";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";

interface IBattery {
  level: number;
  charging: boolean;
}

function batterySymbol(level: number, charging: boolean): SFSymbol {
  if (charging) return "battery.100.bolt";
  if (level <= 20) return "battery.25";
  if (level <= 50) return "battery.50";
  if (level <= 80) return "battery.75";

  return "battery.100";
}

export function Battery(props: IBattery) {
  const { level, charging } = props;
  const { t } = useTranslation();

  return (
    <View style={[layout.row, { gap: 5 }]}>
      <Icon
        name={batterySymbol(level, charging)}
        color={level <= 20 && !charging ? colors.red : colors.sub}
        size={18}
      />

      <Text kind="caption">
        {t(charging ? "glasses.batteryCharging" : "glasses.percent", { level })}
      </Text>
    </View>
  );
}
