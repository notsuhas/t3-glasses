import { StyleSheet, View } from "react-native";

import { useTranslation } from "../../i18n/setup.ts";
import { user as sample } from "../../state/demo/data.ts";
import { useSettings } from "../../state/preferences.ts";
import { useT3 } from "../../state/t3/context.ts";
import { useServer } from "../../state/t3/server.ts";
import { Press } from "../../ui/motion/Press.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors } from "../../ui/theme/tokens.ts";
import { serverDot } from "./history/dot.ts";
import { StatusDot } from "./history/StatusDot.tsx";
import { goTo } from "./navigate.ts";
import { rows } from "./styles.ts";

interface IFooter {
  current: string;
}

const styles = StyleSheet.create({
  footer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    paddingTop: 8,
    gap: 2,
  },
  server: { minHeight: 40, gap: 12 },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.ice,
    alignItems: "center",
    justifyContent: "center",
  },
});

export function Footer(props: IFooter) {
  const { t } = useTranslation();

  const { current } = props;
  const name = useSettings((state) => (state.demo ? sample : state.settings.assistant.userName));
  const { status } = useT3();
  const { host, connected } = useServer();
  const label = connected ? t("drawer.hostConnected", { host }) : t("connection.offline");

  return (
    <View style={styles.footer}>
      <Press
        feedback="row"
        style={[rows.nav, styles.server]}
        onPress={() => goTo("/settings/connection", current)}
        accessibilityLabel={label}
      >
        <View style={{ width: 22, alignItems: "center" }}>
          <StatusDot tone={serverDot(connected, status)} />
        </View>

        <Text kind="caption" numberOfLines={1} style={rows.title}>
          {label}
        </Text>
      </Press>

      <Press
        feedback="row"
        style={rows.nav}
        onPress={() => goTo("/settings", current)}
        accessibilityLabel={name ? `${name}, ${t("common.settings")}` : t("common.settings")}
      >
        <View style={styles.avatar}>
          {name ? (
            <Text bold color={colors.blue}>
              {name.slice(0, 1).toUpperCase()}
            </Text>
          ) : (
            <Icon name="person" size={18} color={colors.blue} />
          )}
        </View>

        <Text kind="section" style={rows.label} numberOfLines={1}>
          {name || t("common.settings")}
        </Text>

        <Icon name="gearshape" size={20} color={colors.sub} />
      </Press>
    </View>
  );
}
