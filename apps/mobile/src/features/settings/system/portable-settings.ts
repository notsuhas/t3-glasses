import { AppError } from "@repo/core/errors";
import { parseSettings, type TSettings } from "@repo/core/settings";

import { useSettings } from "../../../state/preferences.ts";
import { useSession } from "../../../state/session.ts";
import { clearEventLog } from "./event-log.ts";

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

function parseImported(input: string) {
  try {
    return parseSettings(JSON.parse(input));
  } catch {
    return null;
  }
}

export function importSettings(input: string) {
  const parsed = parseImported(input);

  if (!parsed) return "invalid";
  if (parsed instanceof AppError) return "unknown";

  return applySettings(parsed);
}

function applySettings(parsed: TSettings) {
  const { settings, update } = useSettings.getState();

  const imported = update({
    settings: {
      ...parsed,
      connection: settings.connection,
      permissions: { ...parsed.permissions, dangerousMode: false },
    },
  });

  if (!imported) return "failed";

  useSession.getState().setAccess(null);

  if (!parsed.privacy.diagnosticLogs) clearEventLog();

  return "success";
}
