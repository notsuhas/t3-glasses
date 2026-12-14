import { router } from "expo-router";
import { View } from "react-native";

import { optionLabel, useTranslation } from "../../i18n/setup.ts";
import { saveThread } from "../../state/threads.ts";
import { Button } from "../../ui/primitives/Button.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";
import type { IThread } from "../thread/model.ts";
import { useCountdown } from "./use-countdown.ts";

interface ICard {
  thread: IThread;
}

export function Card(props: ICard) {
  const { t } = useTranslation();

  const { thread } = props;
  const remaining = useCountdown(thread);

  function confirm() {
    router.push({ pathname: "/approval", params: { id: thread.id } });
  }

  function deny() {
    saveThread({
      ...thread,
      status: "denied",
      decision: "deny",
      summary: t("approvals.youDeniedThisCommandTheBuildFolder"),
    });
  }

  return (
    <View style={layout.stack}>
      <View style={layout.panel}>
        <View style={layout.row}>
          <Icon name="shield" />

          <Text kind="section">
            {remaining ? t("approvals.allowThisCommand") : t("approvals.stillWaitingForYou")}
          </Text>
        </View>

        <Text kind="caption">
          {thread.project} · {optionLabel(thread.provider)} · {thread.model}
        </Text>

        <Text kind="code" style={{ padding: 14, borderRadius: 16, backgroundColor: colors.fog }}>
          {t("approvals.rmRfBuild")}
        </Text>

        {remaining ? (
          <Text kind="caption">{t("approvals.secondsLeft", { count: remaining })}</Text>
        ) : (
          <Text>{t("approvals.youDidntAnswerSoItsStillPending")}</Text>
        )}

        <View style={layout.row}>
          <View style={layout.grow}>
            <Button tone="soft" label={t("common.deny")} onPress={deny} />
          </View>

          <View style={layout.grow}>
            <Button label={t("common.approve")} onPress={confirm} />
          </View>
        </View>

        <Button tone="link" label={t("common.alwaysForThisThread")} onPress={confirm} />
      </View>

      <Text center color={colors.sub}>
        {t("approvals.sayApproveOrDeny")}
      </Text>
    </View>
  );
}
