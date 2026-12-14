import { router } from "expo-router";
import { Pressable, View } from "react-native";

import { useTranslation, optionLabel } from "../../i18n/setup.ts";
import { Button } from "../../ui/primitives/Button.tsx";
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
    <Pressable onPress={showRun} style={layout.panel}>
      <View style={layout.row}>
        <Icon name="sparkles" color={colors.violet} />

        <View style={layout.grow}>
          <Text bold>{thread.title}</Text>

          <Text kind="caption">
            {optionLabel(thread.provider)} · {thread.model} · {thread.project}
          </Text>
        </View>

        <Icon name="chevron.right" size={16} />
      </View>

      <View style={layout.row}>
        <Text kind="caption" style={layout.grow} color={colors.blue}>
          {optionLabel(thread.status)} · {thread.duration}
        </Text>

        <Button tone="link" label={t("voice.openThread")} onPress={showRun} />
      </View>
    </Pressable>
  );
}
