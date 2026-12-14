import { useWindowDimensions } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { Orb } from "../../../ui/art/Orb.tsx";
import { Float } from "../art/Float.tsx";
import { largeHero } from "../chrome/metrics.ts";
import { useFlowApi } from "../flow/store.ts";
import { useActions } from "../flow/use-actions.ts";
import { Frame } from "./Frame.tsx";

export function Welcome() {
  const { t } = useTranslation();
  const { advance } = useFlowApi();
  const { height } = useWindowDimensions();

  useActions({
    label: t("onboarding.getStarted"),
    onPress: advance,
    note: t("onboarding.youllNeedARunningT3CodeServer"),
  });

  return (
    <Frame
      large
      art={
        <Float>
          <Orb size={Math.round(largeHero(height) * 0.82)} />
        </Float>
      }
      title={t("onboarding.welcomeTitle")}
      body={t("onboarding.welcomeBody")}
    />
  );
}
