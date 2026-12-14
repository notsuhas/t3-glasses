import { t } from "../../i18n/setup.ts";
import { router } from "expo-router";

export const steps = [
  t("onboarding.welcome"),
  t("onboarding.connectT3"),
  t("onboarding.connectGlasses"),
  t("common.permissions"),
  t("onboarding.defaults"),
  t("onboarding.assistantProject"),
  t("common.done"),
];

export function revisit(index: number) {
  router.push({ pathname: "/setup", params: { step: String(index) } });
}
