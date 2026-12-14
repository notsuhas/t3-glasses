import { Pressable } from "react-native";

import { useTranslation } from "../../i18n/setup.ts";
import { Glass } from "../../ui/glass/Glass.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";

interface IStop {
  onPress: () => void;
}

export function Stop(props: IStop) {
  const { t } = useTranslation();

  const { onPress } = props;

  return (
    <Glass interactive tint={colors.rose}>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={[layout.row, { paddingHorizontal: 22, paddingVertical: 12, gap: 7 }]}
      >
        <Icon name="waveform" size={21} color={colors.red} />

        <Text kind="reply" bold color={colors.red}>
          {t("voice.stop")}
        </Text>
      </Pressable>
    </Glass>
  );
}
