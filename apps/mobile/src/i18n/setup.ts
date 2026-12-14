import { getLocales } from "expo-localization";
import i18next from "i18next";
import { initReactI18next, useTranslation as useLocale } from "react-i18next";

import { BRAND } from "@repo/core/brand";

import { options } from "./config.ts";
import { english } from "./english.ts";
import type { TOption, TTranslate } from "./keys.ts";

void i18next.use(initReactI18next).init(options(getLocales()[0].languageTag, BRAND.name));

export const t: TTranslate = (key, params) => i18next.t(key, params ?? {});

export function useTranslation(): { t: TTranslate } {
  const { t: translate } = useLocale();

  return { t: (key, params) => translate(key, params ?? {}) };
}

function knownOption(value: string): value is TOption {
  return Object.hasOwn(english.options, value);
}

export function optionLabel(value: string) {
  if (!knownOption(value)) return value;

  return t(`options.${value}`);
}
