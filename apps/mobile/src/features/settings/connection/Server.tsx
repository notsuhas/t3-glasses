import { View } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { useServer } from "../../../state/t3/server.ts";
import { Icon } from "../../../ui/primitives/Icon.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";

export function Server() {
  const { t } = useTranslation();

  const { host, version, connected } = useServer();

  return (
    <View style={[layout.row, layout.panel]}>
      <Icon name="server.rack" />

      <View style={layout.grow}>
        <Text bold>{host}</Text>

        <Text kind="caption">{t("system.vVersion", { version })}</Text>
      </View>

      <Icon name="circle.fill" size={8} color={connected ? colors.ok : colors.sub} />

      <Text kind="caption">{t(connected ? "common.connected" : "connection.offline")}</Text>
    </View>
  );
}
