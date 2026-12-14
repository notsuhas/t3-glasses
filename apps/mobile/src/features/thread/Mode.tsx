import { router } from "expo-router";
import { Pressable } from "react-native";

import { optionLabel, useTranslation } from "../../i18n/setup.ts";
import { useAgent } from "../../state/t3/agents.ts";
import { Glass } from "../../ui/glass/Glass.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import type { IThread } from "./model.ts";

interface IMode {
  thread?: IThread | undefined;
}

export function Mode(props: IMode) {
  const { t } = useTranslation();

  const { thread } = props;
  const agent = useAgent();
  const { provider, model } = thread ?? agent;

  return (
    <Glass interactive style={{ flexShrink: 1, width: 174 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("thread.allAgentsModels")}
        onPress={() => router.push({ pathname: "/picker", params: { id: thread?.id ?? "" } })}
      >
        <Text
          numberOfLines={1}
          style={{ paddingHorizontal: 12, paddingVertical: 12, fontSize: 15 }}
        >
          {optionLabel(provider)} · {model}
        </Text>
      </Pressable>
    </Glass>
  );
}
