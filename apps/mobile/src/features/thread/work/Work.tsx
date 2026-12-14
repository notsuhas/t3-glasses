import { useState } from "react";
import { Pressable, View } from "react-native";

import { useTranslation, optionLabel } from "../../../i18n/setup.ts";
import { Icon } from "../../../ui/primitives/Icon.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { layout } from "../../../ui/theme/tokens.ts";
import type { IThread } from "../model.ts";

interface IWork {
  thread: IThread;
  login: boolean;
}

export function Work(props: IWork) {
  const { thread, login } = props;
  const { t } = useTranslation();

  const running = thread.status === "running";
  const [expanded, setExpanded] = useState(!running);

  return (
    <View style={expanded ? layout.panel : undefined}>
      <Pressable style={layout.row} onPress={() => setExpanded(!expanded)}>
        <Icon name="terminal" size={19} />

        <Text bold style={layout.grow}>
          {t("common.showWork")}
        </Text>

        <Icon name={expanded ? "chevron.down" : "chevron.right"} size={15} />
      </Pressable>

      {expanded &&
        (login ? (
          <>
            <Row compact icon="terminal" label={t("thread.reproducedOnRun3")} selected />

            <Row
              compact
              icon="doc"
              label={t("thread.loginFile")}
              value={t("thread.edits", { added: 6, removed: 3 })}
            />

            <Row
              compact
              icon="doc"
              label={t("thread.sessionFile")}
              value={t("thread.edits", { added: 2, removed: 1 })}
            />

            <Row
              compact
              icon="terminal"
              label={running ? t("thread.partialResults") : t("thread.finalResults")}
              selected
            />
          </>
        ) : (
          <Text kind="caption">
            {optionLabel(thread.provider)} · {optionLabel(thread.status)} · {thread.duration}
          </Text>
        ))}
    </View>
  );
}
