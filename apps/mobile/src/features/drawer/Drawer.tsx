import { router, type Href } from "expo-router";
import type { SFSymbol } from "expo-symbols";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { t, optionLabel } from "../../i18n/setup.ts";
import { useServer } from "../../state/t3/server.ts";
import { useThreads } from "../../state/threads.ts";
import { back, newChat } from "../../ui/navigation/actions.ts";
import { Chip } from "../../ui/primitives/Chip.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";

const items: [SFSymbol, string, Href][] = [
  ["square.and.pencil", t("common.newChat"), "/"],
  ["magnifyingglass", t("common.search"), "/search"],
  ["checklist", t("drawer.tasks"), "/tasks"],
  ["eyeglasses", t("common.glasses"), "/glasses"],
];

export function Drawer() {
  const { top, bottom } = useSafeAreaInsets();
  const threads = useThreads();
  const { host, connected } = useServer();

  return (
    <View style={{ flex: 1, backgroundColor: colors.dim, flexDirection: "row" }}>
      <View
        style={{
          width: "82%",
          backgroundColor: colors.paper,
          borderTopRightRadius: 34,
          borderBottomRightRadius: 34,
          paddingHorizontal: 21,
          paddingTop: top + 10,
          paddingBottom: bottom + 12,
          boxShadow: colors.shadow,
        }}
      >
        <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
          {items.map(([icon, label, path]) => (
            <Pressable
              key={label}
              style={[layout.row, { minHeight: 51, gap: 17 }]}
              onPress={() => (path === "/" ? newChat() : router.replace(path))}
            >
              <Icon name={icon} />

              <Text kind="section">{label}</Text>
            </Pressable>
          ))}

          {["today", "yesterday", "earlier"].map((group) => (
            <View key={group} style={{ paddingTop: 25, gap: 14 }}>
              <Text kind="caption">{optionLabel(group)}</Text>

              {threads
                .filter((item) => item.group === group)
                .map((item) => (
                  <Pressable
                    key={item.id}
                    style={layout.row}
                    onPress={() =>
                      router.replace({ pathname: "/thread/[id]", params: { id: item.id } })
                    }
                  >
                    <Text style={layout.grow} numberOfLines={1}>
                      {item.title}
                    </Text>

                    <Chip label={item.project} tone="muted" />
                  </Pressable>
                ))}
            </View>
          ))}
        </ScrollView>

        <Pressable
          style={[layout.row, { minHeight: 51 }]}
          onPress={() => router.replace("/settings")}
        >
          <Icon name="gearshape" />

          <Text kind="section">{t("common.settings")}</Text>
        </Pressable>

        <Pressable style={layout.row} onPress={() => router.replace("/settings/connection")}>
          <Icon name="circle.fill" size={8} color={connected ? colors.ok : colors.sub} />

          <Text kind="caption">
            {connected ? t("drawer.hostConnected", { host }) : t("connection.offline")}
          </Text>
        </Pressable>
      </View>

      <Pressable style={layout.grow} accessibilityLabel={t("drawer.closeDrawer")} onPress={back} />
    </View>
  );
}
