import { View } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { useT3 } from "../../../state/t3/context.ts";
import { useServer } from "../../../state/t3/server.ts";
import { Icon } from "../../../ui/primitives/Icon.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors } from "../../../ui/theme/tokens.ts";
import { Row } from "../layout/Row.tsx";
import { Section } from "../layout/Section.tsx";

export function Server() {
  const { t } = useTranslation();
  const { status } = useT3();
  const { host, address, version, connected } = useServer();
  const connecting = !connected && (status === "connecting" || status === "waiting");

  const state = connected
    ? t("common.connected")
    : connecting
      ? t("connection.serverConnecting")
      : t("connection.offline");

  return (
    <Section>
      <Row
        icon="server.rack"
        label={host}
        detail={address && address !== host ? address : undefined}
        end={
          <View style={{ alignItems: "flex-end", gap: 3 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
              <Icon
                name="circle.fill"
                size={7}
                color={connected ? colors.ok : connecting ? colors.blue : colors.sub}
              />

              <Text kind="caption">{state}</Text>
            </View>

            {connected && <Text kind="caption">{t("system.vVersion", { version })}</Text>}
          </View>
        }
      />
    </Section>
  );
}
