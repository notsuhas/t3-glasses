import type { TPreferences } from "../model.ts";

const fields = new Set([
  "provider",
  "model",
  "effort",
  "project",
  "engine",
  "voice",
  "phrase",
  "policy",
  "gap",
  "mode",
  "engineVoice",
  "mic",
  "realtime",
  "camera",
  "speed",
]);

export function profileSlots(values: TPreferences): TPreferences {
  return Object.fromEntries(Object.entries(values).filter(([key]) => fields.has(key)));
}

export function activate(values: TPreferences, profile: TPreferences): TPreferences {
  const shared = Object.entries(values).filter(([key]) => !fields.has(key));

  return { ...Object.fromEntries(shared), ...profileSlots(profile) };
}
