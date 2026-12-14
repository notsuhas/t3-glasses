import { router } from "expo-router";
import { View } from "react-native";

import { useTranslation, optionLabel } from "../../i18n/setup.ts";
import { Press } from "../../ui/motion/Press.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";
import type { IThread } from "../thread/model.ts";

interface IDispatch {
  thread: IThread;
}

export function Dispatch(props: IDispatch) {
  const { t } = useTranslation();

  const { thread } = props;

  function showRun() {
    router.replace({ pathname: "/thread/[id]", params: { id: thread.id } });
  }

  return (
    <View style={layout.stack}>
      <Press
        onPress={showRun}
        accessibilityHint={t("voice.openThread")}
        style={[layout.panel, layout.row, { padding: 14 }]}
      >
        <View
          style={[
            layout.center,
            { width: 38, height: 38, borderRadius: 13, backgroundColor: colors.ice },
          ]}
        >
          <Icon name="sparkles" color={colors.violet} size={19} />
        </View>

        <View style={[layout.grow, { gap: 3 }]}>
          <Text bold>{thread.title}</Text>

          <Text kind="caption">
            {optionLabel(thread.provider)} · {thread.model} · {thread.project}
          </Text>

          <Text kind="fine" color={colors.blue}>
            {optionLabel(thread.status)} · {thread.duration}
          </Text>
        </View>

        <Icon name="chevron.right" size={13} color={colors.sub} />
      </Press>

      {(thread.status === "running" || thread.status === "needsApproval") && (
        <Press
          feedback="row"
          onPress={() => router.push({ pathname: "/cancel", params: { id: thread.id } })}
          style={[layout.center, { minHeight: 44, borderRadius: 22, overflow: "hidden" }]}
        >
          <Text kind="caption" color={colors.red}>
            {t("voice.cancelRun")}
          </Text>
        </Press>
      )}
    </View>
  );
}
