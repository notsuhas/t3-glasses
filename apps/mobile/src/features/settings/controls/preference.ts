import { useCallback } from "react";

import type { TSettings } from "@repo/core/settings";

import { useSettings } from "../../../state/preferences.ts";

export function usePreference<D extends keyof TSettings, K extends keyof TSettings[D]>(
  domain: D,
  key: K,
) {
  const value = useSettings((state) => state.settings[domain][key]);

  const onChange = useCallback(
    (next: TSettings[D][K]) => {
      const { settings, set } = useSettings.getState();

      return (
        Object.is(settings[domain][key], next) || set(domain, { ...settings[domain], [key]: next })
      );
    },
    [domain, key],
  );

  return { value, onChange };
}
