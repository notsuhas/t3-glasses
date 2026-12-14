import { t } from "../i18n/setup.ts";

export function now() {
  return Date.now();
}

export function localTime() {
  return new Date().toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

export function greeting() {
  const hour = new Date().getHours();

  if (hour < 12) return t("common.goodMorning");

  return hour < 18 ? t("common.goodAfternoon") : t("common.goodEvening");
}

export function zone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}
