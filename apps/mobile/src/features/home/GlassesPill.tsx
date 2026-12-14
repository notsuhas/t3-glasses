import { router } from "expo-router";
import { Pressable, StyleSheet } from "react-native";

import { useTranslation } from "../../i18n/setup.ts";
import { useWearable } from "../../state/native/device.ts";
import { Glass } from "../../ui/glass/Glass.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";

const styles = StyleSheet.create({
  pill: { minHeight: 44, paddingHorizontal: 13, gap: 6 },
  value: { fontWeight: "500", fontVariant: ["tabular-nums"] },
});

function openGlasses() {
  router.push("/glasses");
}

export function GlassesPill() {
  const { t } = useTranslation();
  const { active, glasses } = useWearable();
  const known = active?.batteryLevel != null;
  const status = known ? glasses.battery : t("home.connected");

  const label = known
    ? t("home.battery", { name: glasses.name, level: status })
    : t("home.connectedTo", { name: glasses.name });

  return (
    <Glass interactive>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={active ? label : t("home.pairGlasses")}
        onPress={openGlasses}
        style={[layout.row, styles.pill]}
      >
        <Icon name="eyeglasses" size={22} />

        <Text kind="caption" color={colors.ink} style={styles.value}>
          {active ? status : t("home.pair")}
        </Text>
      </Pressable>
    </Glass>
  );
}
