import { useLocalSearchParams } from "expo-router";
import { View } from "react-native";

import { optionLabel, useTranslation } from "../../i18n/setup.ts";
import { useSettings } from "../../state/preferences.ts";
import { useSwitch } from "../../state/t3/switch.ts";
import { useThread } from "../../state/threads.ts";
import { haptics } from "../../ui/motion/haptics.ts";
import { Sheet } from "../../ui/navigation/Sheet.tsx";
import { Button } from "../../ui/primitives/Button.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";

type TMode = "wait" | "interrupt";

const feedback: Record<TMode, () => void> = {
  wait: () => haptics.sheetCommit(),
  interrupt: () => haptics.destructiveConfirm(),
};

export function Busy() {
  const { t } = useTranslation();
  const demo = useSettings((state) => state.demo);

  const { id, provider, model, effort } = useLocalSearchParams<{
    id: string;
    provider: string;
    model: string;
    effort: string;
  }>();

  const thread = useThread(id);
  const { change, saving } = useSwitch(thread);

  function apply(mode: TMode) {
    if (!thread || saving) return;

    feedback[mode]();
    void change({ provider, model, effort }, mode);
  }

  return (
    <Sheet title={t("picker.busyRightNow")}>
      {!thread ? (
        <Text>{t("thread.threadUnavailable")}</Text>
      ) : (
        <>
          <Text>
            {t("picker.busyExplanation", {
              provider: optionLabel(thread.provider),
              providerValue: optionLabel(provider),
            })}
          </Text>

          <View style={layout.stack}>
            <Button
              disabled={saving}
              label={t("picker.switchWhenItFinishes")}
              onPress={() => apply("wait")}
            />
            <Button
              disabled={saving}
              label={t("picker.stopAndSwitchNow")}
              tone="danger"
              onPress={() => apply("interrupt")}
            />
          </View>

          {demo && (
            <View style={[layout.row, layout.center]}>
              <Icon name="waveform" size={18} color={colors.sub} />
              <Text kind="caption">{t("picker.orSayInterruptAndSwitch")}</Text>
            </View>
          )}
        </>
      )}
    </Sheet>
  );
}
