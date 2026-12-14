import { router } from "expo-router";
import { Pressable, View } from "react-native";

import { useTranslation, optionLabel } from "../../i18n/setup.ts";
import { useThreads } from "../../state/threads.ts";
import { openThread } from "../../ui/navigation/actions.ts";
import { Page } from "../../ui/navigation/Page.tsx";
import { Chip } from "../../ui/primitives/Chip.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { IconButton } from "../../ui/primitives/IconButton.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";

export function Tasks() {
  const { t } = useTranslation();

  const threads = useThreads();

  return (
    <Page
      menu
      title={t("tasks.tasks")}
      end={
        <IconButton
          name="magnifyingglass"
          label={t("common.search")}
          onPress={() => router.push("/search")}
        />
      }
    >
      {[t("tasks.runningNow"), t("tasks.finishedToday"), t("tasks.earlier")].map((label, index) => {
        const items = threads.filter((thread) => {
          if (thread.status === "running" || thread.status === "needsApproval") return index === 0;

          return index === (thread.group === "today" ? 1 : 2);
        });

        if (!items.length) return null;

        return (
          <View key={label}>
            <Text kind="section">{label}</Text>

            {items.map((item) => (
              <View key={item.id} style={[layout.divider, { gap: 10, paddingVertical: 18 }]}>
                <Pressable style={{ gap: 5 }} onPress={() => openThread(item.id)}>
                  <View style={layout.row}>
                    <Text bold style={layout.grow}>
                      {item.title}
                    </Text>

                    <Text kind="caption">{index === 0 ? item.duration : item.time}</Text>
                  </View>

                  <Text kind="caption">
                    {optionLabel(item.provider)} · {item.model} · {item.project}
                  </Text>

                  <Text numberOfLines={2}>{item.summary}</Text>
                </Pressable>

                <View style={layout.row}>
                  {item.status === "needsApproval" ? (
                    <Chip
                      tone="danger"
                      label={optionLabel(item.status)}
                      onPress={() => openThread(item.id)}
                    />
                  ) : (
                    <>
                      <Icon
                        name={
                          item.status === "running"
                            ? "sparkles"
                            : item.status === "done"
                              ? "checkmark"
                              : "xmark"
                        }
                        size={18}
                        color={colors.violet}
                      />

                      <Text style={layout.grow} kind="caption" color={colors.blue}>
                        {optionLabel(item.status)}
                      </Text>
                    </>
                  )}

                  {item.status === "running" && (
                    <Chip
                      label={t("common.cancel")}
                      onPress={() => router.push({ pathname: "/cancel", params: { id: item.id } })}
                    />
                  )}
                </View>
              </View>
            ))}
          </View>
        );
      })}
    </Page>
  );
}
