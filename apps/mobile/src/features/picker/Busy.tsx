import { useLocalSearchParams } from "expo-router";

import { optionLabel, useTranslation } from "../../i18n/setup.ts";
import { saveThread, useThread } from "../../state/threads.ts";
import { back } from "../../ui/navigation/actions.ts";
import { Sheet } from "../../ui/navigation/Sheet.tsx";
import { Button } from "../../ui/primitives/Button.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { selectModel } from "../thread/model.ts";

export function Busy() {
  const { t } = useTranslation();

  const { id, provider, model, effort } = useLocalSearchParams<{
    id: string;
    provider: string;
    model: string;
    effort: string;
  }>();

  const thread = useThread(id);

  function apply(interrupt: boolean) {
    if (thread) saveThread(selectModel(thread, { provider, model, effort }, interrupt));

    back();
  }

  return (
    <Sheet title={t("picker.busyRightNow")}>
      <Text>
        {t("picker.busyExplanation", {
          provider: optionLabel(thread?.provider ?? ""),
          providerValue: optionLabel(provider),
        })}
      </Text>

      <Button label={t("picker.switchWhenItFinishes")} onPress={() => apply(false)} />

      <Button label={t("picker.stopAndSwitchNow")} tone="soft" onPress={() => apply(true)} />

      <Text center kind="caption">
        {t("picker.orSayInterruptAndSwitch")}
      </Text>
    </Sheet>
  );
}
