import type { TSettings } from "@repo/core/settings";

type TCredentialSlots = Pick<TSettings, "brain" | "realtime">;

function withoutCredentials<T extends TCredentialSlots>(settings: T) {
  const { brain, realtime } = settings;

  return {
    ...settings,
    brain: {
      ...brain,
      directModel: { ...brain.directModel, credentialId: null },
    },
    realtime: {
      ...realtime,
      geminiLive: { ...realtime.geminiLive, credentialId: null },
      openAiRealtime: { ...realtime.openAiRealtime, credentialId: null },
    },
  };
}

export function exportableSettings(settings: TSettings) {
  return {
    ...withoutCredentials(settings),
    connection: undefined,
    profiles: {
      ...settings.profiles,
      saved: settings.profiles.saved.map(withoutCredentials),
    },
  };
}
