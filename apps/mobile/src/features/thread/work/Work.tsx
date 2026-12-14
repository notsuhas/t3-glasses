import { useState } from "react";
import { View } from "react-native";

import { optionLabel, useTranslation } from "../../../i18n/setup.ts";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { layout } from "../../../ui/theme/tokens.ts";
import type { IThread } from "../model.ts";
import { Disclosure } from "./Disclosure.tsx";

interface IWork {
  thread: IThread;
  login: boolean;
}

const LOGIN_STEPS = 4;

export function Work(props: IWork) {
  const { thread, login } = props;
  const { t } = useTranslation();

  const running = thread.status === "running";
  const [expanded, setExpanded] = useState(!running);

  return (
    <Disclosure
      style={layout.panel}
      bold
      icon="terminal"
      label={t("common.showWork")}
      detail={login ? t("thread.steps", { count: LOGIN_STEPS }) : undefined}
      open={expanded}
      onToggle={() => setExpanded(!expanded)}
    >
      {login ? (
        <View>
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
        </View>
      ) : (
        <Text kind="caption">
          {optionLabel(thread.provider)} · {optionLabel(thread.status)} · {thread.duration}
        </Text>
      )}
    </Disclosure>
  );
}
