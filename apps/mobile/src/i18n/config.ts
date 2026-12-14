import type { InitOptions } from "i18next";

import { english } from "./english.ts";

const resources = { en: { translation: english } };

export function options(language: string, appName: string): InitOptions {
  return {
    resources,
    lng: language,
    supportedLngs: Object.keys(resources),
    fallbackLng: "en",
    initAsync: false,
    nsSeparator: false,
    interpolation: { escapeValue: false, defaultVariables: { appName } },
  };
}
