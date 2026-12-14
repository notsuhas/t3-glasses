import { router } from "expo-router";
import { useContext } from "react";
import { Pressable, StyleSheet } from "react-native";
import { useShallow } from "zustand/react/shallow";

import { useTranslation } from "../../i18n/setup.ts";
import { useDevice } from "../../state/native/device.ts";
import { useSettings } from "../../state/preferences.ts";
import { GlassContext } from "../../ui/glass/context.ts";
import { Glass } from "../../ui/glass/Glass.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";

const styles = StyleSheet.create({
  pill: { minHeight: 36, paddingHorizontal: 13, gap: 6 },
  value: { fontWeight: "500", fontVariant: ["tabular-nums"] },
  pressed: { opacity: 0.65 },
});

function openGlasses() {
  router.push("/glasses");
}

export function GlassesPill() {
  const { t } = useTranslation();
  const glass = useContext(GlassContext);
  const id = useSettings((state) => state.settings.glasses.deviceId);

  const active = useDevice(
    useShallow((state) => {
      const device = state.devices.find(
        (item) => item.linkState === "connected" && (!id || item.deviceId === id),
      );

      return device && { name: device.name, level: device.batteryLevel };
    }),
  );

  const level =
    active?.level == null ? t("options.unknown") : t("glasses.percent", { level: active.level });

  return (
    <Glass interactive>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          active ? t("home.battery", { name: active.name, level }) : t("home.pairGlasses")
        }
        hitSlop={6}
        onPress={openGlasses}
        style={({ pressed }) => [layout.row, styles.pill, pressed && !glass && styles.pressed]}
      >
        <Icon name="eyeglasses" size={22} />

        <Text kind="caption" color={colors.ink} style={styles.value}>
          {active ? level : t("home.pair")}
        </Text>
      </Pressable>
    </Glass>
  );
}
