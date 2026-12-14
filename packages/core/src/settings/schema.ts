import { z } from "zod";

import { connectionSchema } from "./connection/servers.ts";
import { assistantSchema } from "./conversation/assistant.ts";
import { brainSchema } from "./conversation/brain.ts";
import { permissionsSchema } from "./conversation/permissions.ts";
import { threadsSchema } from "./conversation/threads.ts";
import { glassesSchema } from "./devices/glasses.ts";
import { realtimeSchema } from "./devices/realtime.ts";
import { speechSchema } from "./devices/speech.ts";
import { triggersSchema } from "./devices/triggers.ts";
import { developerSchema, notificationsSchema, privacySchema } from "./preferences.ts";
import { profilesSchema } from "./profiles.ts";

export const settingsSchema = z.object({
  assistant: assistantSchema.prefault({}),
  brain: brainSchema.prefault({}),
  threads: threadsSchema.prefault({}),
  permissions: permissionsSchema.prefault({}),
  speech: speechSchema.prefault({}),
  triggers: triggersSchema.prefault({}),
  glasses: glassesSchema.prefault({}),
  realtime: realtimeSchema.prefault({}),
  connection: connectionSchema.prefault({}),
  notifications: notificationsSchema.prefault({}),
  privacy: privacySchema.prefault({}),
  developer: developerSchema.prefault({}),
  profiles: profilesSchema.prefault({}),
});

export type TSettings = z.output<typeof settingsSchema>;

export const DEFAULT_SETTINGS: TSettings = settingsSchema.parse({});
