import { View } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { server } from "../../../state/preview/data.ts";
import { Icon } from "../../../ui/primitives/Icon.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";

export function Server() {
  const { t } = useTranslation();

  const host = useSettings((state) => state.host);

  return (
    <View style={[layout.row, layout.panel]}>
      <Icon name="server.rack" />

      <View style={layout.grow}>
        <Text bold>{host}</Text>

        <Text kind="caption">
          {t("connection.t3CodeVersionLatency", {
            version: server.version,
            latency: server.latency,
          })}
        </Text>
      </View>

      <Icon name="circle.fill" size={8} color={colors.ok} />

      <Text kind="caption">{t("common.connected")}</Text>
    </View>
  );
}
