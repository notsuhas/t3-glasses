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

export function timestamp(value: string) {
  return Date.parse(value);
}

export function day(value: number) {
  return new Date(value).toLocaleDateString();
}

export function stamp(value: string): { group: "today" | "yesterday" | "earlier"; time: string } {
  const instant = new Date(value);
  const yesterday = new Date();

  yesterday.setDate(yesterday.getDate() - 1);

  if (day(instant.getTime()) === day(now()))
    return {
      group: "today",
      time: instant.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }),
    };

  if (day(instant.getTime()) === day(yesterday.getTime()))
    return { group: "yesterday", time: t("options.yesterday") };

  return { group: "earlier", time: day(instant.getTime()) };
}

export function schedule(callback: () => void, ms: number) {
  const handle = setTimeout(callback, ms);

  return () => clearTimeout(handle);
}
