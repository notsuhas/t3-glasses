import { z } from "zod";

import { brainSchema } from "./conversation/brain.ts";
import { permissionsSchema } from "./conversation/permissions.ts";
import { threadsSchema } from "./conversation/threads.ts";
import { glassesSchema } from "./devices/glasses.ts";
import { realtimeSchema } from "./devices/realtime.ts";
import { speechSchema } from "./devices/speech.ts";
import { triggersSchema } from "./devices/triggers.ts";
import { optionId } from "./option-id.ts";

const profileSchema = z.object({
  id: optionId,
  name: optionId,
  brain: brainSchema.prefault({}),
  permissions: permissionsSchema.prefault({}),
  threads: threadsSchema.prefault({}),
  glasses: glassesSchema.prefault({}),
  realtime: realtimeSchema.prefault({}),
  speech: speechSchema.prefault({}),
  triggers: triggersSchema.prefault({}),
});

export const profilesSchema = z
  .object({
    saved: z.array(profileSchema).default([]),
    activeId: optionId.nullable().default(null),
  })
  .refine(({ saved }) => new Set(saved.map(({ id }) => id)).size === saved.length, {
    path: ["saved"],
    message: "Profile IDs must be unique",
  })
  .refine(({ saved, activeId }) => activeId === null || saved.some(({ id }) => id === activeId), {
    path: ["activeId"],
    message: "Active profile is missing",
  });
