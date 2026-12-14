import { createMMKV } from "react-native-mmkv";
import { z } from "zod";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { AppError } from "@repo/core/errors";
import { DEFAULT_SETTINGS, parseSettings, type TSettings } from "@repo/core/settings";

const key = "app.preferences.v2";

const db = createMMKV({ id: key });

const schema = z.object({
  step: z.number().int().min(0).max(7),
  demo: z.boolean(),
  micEnabled: z.boolean().default(false),
  settings: z.unknown(),
});

const initial = { step: 0, micEnabled: false, demo: false, settings: DEFAULT_SETTINGS };

interface ISettings {
  step: number;
  demo: boolean;
  micEnabled: boolean;
  settings: TSettings;
  update: (patch: Partial<typeof initial>) => boolean;
  set: <D extends keyof TSettings>(domain: D, patch: Partial<TSettings[D]>) => boolean;
  reset: (all: boolean) => void;
}

export const useSettings = create<ISettings>()(
  persist(
    (set, get) => ({
      ...initial,
      update: (patch) => {
        const settings = parseSettings(patch.settings ?? get().settings);

        if (settings instanceof AppError) return false;

        set({ ...patch, settings });

        return true;
      },
      set: (domain, patch) => {
        const { settings, update } = get();

        return update({ settings: { ...settings, [domain]: { ...settings[domain], ...patch } } });
      },
      reset: (all) =>
        set(
          all
            ? initial
            : { settings: { ...DEFAULT_SETTINGS, connection: get().settings.connection } },
        ),
    }),
    {
      name: key,
      storage: createJSONStorage(() => ({
        getItem: (name) => db.getString(name) ?? null,
        setItem: (name, value) => db.set(name, value),
        removeItem: (name) => {
          db.remove(name);
        },
      })),
      merge: (raw, state) => {
        const result = schema.safeParse(raw);

        if (!result.success) return state;

        const settings = parseSettings(result.data.settings);

        return settings instanceof AppError ? state : { ...state, ...result.data, settings };
      },
    },
  ),
);

export function useField() {
  const { settings, set } = useSettings();

  return <D extends keyof TSettings, K extends keyof TSettings[D]>(domain: D, key: K) => ({
    value: settings[domain][key],
    onChange: (value: TSettings[D][K]) =>
      set(domain, { ...useSettings.getState().settings[domain], [key]: value }),
  });
}
