import { MenuView } from "@expo/ui/community/menu";
import { router } from "expo-router";

import { optionLabel, useTranslation } from "../../i18n/setup.ts";
import { useSettings, useAgent } from "../../state/preferences.ts";
import { direct, defaultAgent } from "../../state/preview/data.ts";
import { saveThread } from "../../state/threads.ts";
import { Glass } from "../../ui/glass/Glass.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import type { ISelection } from "../picker/model.ts";
import type { IThread } from "./model.ts";

interface IMode {
  thread?: IThread | undefined;
}

export function Mode(props: IMode) {
  const { t } = useTranslation();

  const { thread } = props;
  const agent = useAgent();
  const { provider, model } = thread ?? agent;
  const set = useSettings((state) => state.set);

  function choose(selection: ISelection) {
    if (!thread) {
      set({ ...selection });

      return;
    }

    if (thread.status === "running") {
      router.push({ pathname: "/busy", params: { id: thread.id, ...selection } });

      return;
    }

    saveThread({ ...thread, ...selection });
  }

  return (
    <Glass interactive style={{ flexShrink: 1, width: 174 }}>
      <MenuView
        colorScheme="dark"
        style={{ height: 46 }}
        actions={[
          { id: "agent", title: t("common.claudeCode") },
          { id: "direct", title: t("thread.directModelNoTools") },
          { id: "all", title: t("thread.allAgentsModels") },
        ]}
        onPressAction={({ nativeEvent }) => {
          if (nativeEvent.event === "all")
            router.push({ pathname: "/picker", params: { id: thread?.id ?? "" } });
          else choose(nativeEvent.event === "direct" ? direct : defaultAgent);
        }}
      >
        <Text
          numberOfLines={1}
          style={{ paddingHorizontal: 12, paddingVertical: 12, fontSize: 15 }}
        >
          {optionLabel(provider)} · {model}
        </Text>
      </MenuView>
    </Glass>
  );
}
