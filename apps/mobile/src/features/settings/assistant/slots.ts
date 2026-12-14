import type { TSettings } from "@repo/core/settings";

type TProfile = TSettings["profiles"]["saved"][number];

export function profileSlots(settings: TSettings | TProfile) {
  const { brain, permissions, threads, glasses, realtime, speech, triggers } = settings;

  return {
    brain,
    permissions: { ...permissions, dangerousMode: false },
    threads,
    glasses,
    realtime,
    speech,
    triggers,
  };
}

export function activate(settings: TSettings, profile: TProfile): TSettings {
  return {
    ...settings,
    ...profileSlots(profile),
    profiles: { ...settings.profiles, activeId: profile.id },
  };
}
