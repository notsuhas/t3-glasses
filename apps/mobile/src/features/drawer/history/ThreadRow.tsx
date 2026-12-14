import { memo } from "react";
import { View } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { Press } from "../../../ui/motion/Press.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import type { IThread } from "../../thread/model.ts";
import { goToThread } from "../navigate.ts";
import { rows } from "../styles.ts";
import { threadDot } from "./dot.ts";
import { StatusDot } from "./StatusDot.tsx";

interface IThreadRow {
  id: string;
  title: string;
  project: string;
  status: IThread["status"];
  current: string;
}

function ThreadRowView(props: IThreadRow) {
  const { t } = useTranslation();

  const { id, title, project, status, current } = props;
  const dot = threadDot(status);
  const active = current === `/thread/${id}`;
  const state = dot ? t(`drawer.${dot}`) : undefined;

  return (
    <Press
      feedback="row"
      style={[rows.thread, active && rows.active]}
      onPress={() => goToThread(id, current)}
      accessibilityLabel={[title, project, state].filter(Boolean).join(", ")}
      accessibilityState={{ selected: active }}
    >
      <Text numberOfLines={1} style={rows.title}>
        {title}
      </Text>

      {dot && <StatusDot tone={dot} />}

      <View style={rows.tag}>
        <Text kind="fine" numberOfLines={1}>
          {project}
        </Text>
      </View>
    </Press>
  );
}

export const ThreadRow = memo(ThreadRowView);
