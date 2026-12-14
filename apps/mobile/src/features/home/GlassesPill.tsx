import { router } from "expo-router";
import { Pressable } from "react-native";

import { useTranslation } from "../../i18n/setup.ts";
import { useSettings } from "../../state/preferences.ts";
import { glasses } from "../../state/preview/data.ts";
import { Glass } from "../../ui/glass/Glass.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { layout } from "../../ui/theme/tokens.ts";

export function GlassesPill() {
  const { t } = useTranslation();

  const device = useSettings((state) => state.device);

  return (
    <Glass interactive>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("common.glasses")}
        onPress={() => router.push("/glasses")}
        style={[layout.row, { height: 48, paddingHorizontal: 14, gap: 6 }]}
      >
        <Icon name="eyeglasses" size={26} />

        <Text>{device === "phone" ? t("home.pair") : glasses.battery}</Text>
      </Pressable>
    </Glass>
  );
}
