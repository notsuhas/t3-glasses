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

type TPill = "connected" | "offline" | "unpaired";

function derivePill(connected: boolean, registered: boolean): TPill {
  if (connected) return "connected";

  return registered ? "offline" : "unpaired";
}

function openGlasses() {
  router.push("/glasses");
}

export function GlassesPill() {
  const { t } = useTranslation();
  const { active, registered, glasses } = useWearable();
  const pill = derivePill(!!active, registered);
  const status = glasses.battery ?? t("home.connected");

  const labels: Record<TPill, string> = {
    connected: glasses.battery
      ? t("home.battery", { name: glasses.name, level: glasses.battery })
      : t("home.connectedTo", { name: glasses.name }),
    offline: t("home.glassesOffline"),
    unpaired: t("home.pairGlasses"),
  };

  const values: Record<TPill, string> = {
    connected: status,
    offline: t("home.offline"),
    unpaired: t("home.pair"),
  };

  return (
    <Glass interactive>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={labels[pill]}
        onPress={openGlasses}
        style={[layout.row, styles.pill]}
      >
        <Icon name="eyeglasses" size={22} />

        <Text kind="caption" color={colors.ink} style={styles.value}>
          {values[pill]}
        </Text>
      </Pressable>
    </Glass>
  );
}
