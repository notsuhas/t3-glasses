import { useLocalSearchParams } from "expo-router";

import { optionLabel, useTranslation } from "../../i18n/setup.ts";
import { useSwitch } from "../../state/t3/switch.ts";
import { useThread } from "../../state/threads.ts";
import { Sheet } from "../../ui/navigation/Sheet.tsx";
import { Button } from "../../ui/primitives/Button.tsx";
import { Text } from "../../ui/primitives/Text.tsx";

export function Busy() {
  const { t } = useTranslation();

  const { id, provider, model, effort } = useLocalSearchParams<{
    id: string;
    provider: string;
    model: string;
    effort: string;
  }>();

  const thread = useThread(id);
  const { change, saving } = useSwitch(thread);

  function apply(interrupt: boolean) {
    if (thread && !saving)
      void change({ provider, model, effort }, interrupt ? "interrupt" : "wait");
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
