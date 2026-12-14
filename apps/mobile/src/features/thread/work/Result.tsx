import { View } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { loginChanges } from "../../../state/preview/data.ts";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { layout } from "../../../ui/theme/tokens.ts";
import type { IThread } from "../model.ts";
import { Progress } from "./Progress.tsx";
import { Work } from "./Work.tsx";

interface IResult {
  thread: IThread;
}

export function Result(props: IResult) {
  const { thread } = props;
  const { t } = useTranslation();

  const running = thread.status === "running";
  const login = thread.id === "login" && (running || thread.status === "done");

  if (thread.id === "look" && !running)
    return (
      <View style={layout.panel}>
        <Row
          compact
          icon="doc"
          label={t("thread.loginscreenTsx")}
          detail={t("thread.mobileAppLine84")}
        />
      </View>
    );

  return (
    <View style={layout.stack}>
      {running && <Progress thread={thread} />}

      {!running && login && (
        <>
          <Text kind="section">{t("thread.whatChanged")}</Text>

          <Text kind="reply">{loginChanges}</Text>
        </>
      )}

      <Work key={thread.status} thread={thread} login={login} />
    </View>
  );
}
