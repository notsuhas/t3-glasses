import { createMMKV } from "react-native-mmkv";
import { z } from "zod";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { preferences, type TPreferences } from "../features/settings/model.ts";
import { defaultAgent, profiles, server } from "./preview/data.ts";

const key = "app.preferences.v1";

const db = createMMKV({ id: key });

const schema = z.object({
  step: z.number().int().min(0).max(7),
  profile: z.string(),
  saved: z.array(z.object({ name: z.string(), values: preferences })),
  values: preferences,
  host: z.string(),
  address: z.string(),
  device: z.enum(["phone", "mock", "glasses"]),
});

type TSaved = z.infer<typeof schema>;

const initial: TSaved = {
  step: 0,
  profile: "Deep",
  saved: profiles,
  values: { ...defaultAgent },
  host: server.name,
  address: server.url,
  device: "phone",
};

interface ISettings extends TSaved {
  update: (patch: Partial<TSaved>) => void;
  set: (patch: TPreferences) => void;
  reset: (all: boolean) => void;
}

export const useSettings = create<ISettings>()(
  persist(
    (set) => ({
      ...initial,
      update: (patch) => set(patch),
      set: (patch) => set((state) => ({ values: { ...state.values, ...patch } })),
      reset: (all) =>
        set(all ? initial : { values: initial.values, profile: initial.profile, saved: profiles }),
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

        return result.success ? { ...state, ...result.data } : state;
      },
    },
  ),
);

export function useAgent() {
  const values = useSettings((state) => state.values);

  return {
    provider: String(values.provider ?? defaultAgent.provider),
    model: String(values.model ?? defaultAgent.model),
    effort: String(values.effort ?? defaultAgent.effort),
  };
}
