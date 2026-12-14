import { View } from "react-native";

import { useTranslation } from "../../i18n/setup.ts";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout, radius, space } from "../../ui/theme/tokens.ts";
import type { IThread } from "../thread/model.ts";
import { Countdown } from "./Countdown.tsx";

interface IPrompt {
  thread: IThread;
}

export function Prompt(props: IPrompt) {
  const { thread } = props;
  const { t } = useTranslation();

  return (
    <View style={layout.stack}>
      <Text>
        {thread.request
          ? t("approvals.request", { kind: thread.request.kind, project: thread.project })
          : t("approvals.thisPermanentlyDeletesTheBuildFolderIn", { project: thread.project })}
      </Text>

      {thread.request ? (
        <Text kind="caption">{t("approvals.unavailable")}</Text>
      ) : (
        <Text
          selectable
          kind="code"
          style={{
            padding: space.md,
            borderRadius: radius.control,
            backgroundColor: colors.fog,
          }}
        >
          {t("approvals.rmRfBuild")}
        </Text>
      )}

      <Countdown thread={thread} />
      {!thread.request && (
        <Text center kind="caption">
          {t("approvals.sayApproveOrDeny")}
        </Text>
      )}
    </View>
  );
}
