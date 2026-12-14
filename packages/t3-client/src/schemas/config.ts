import { z } from "zod";

import { knownOrUnknown, RUNTIME_MODES, tolerantArray } from "./tolerant.ts";

const model = z.object({
  slug: z.string(),
  name: z.string(),
  shortName: z.string().optional(),
  isDefault: z.boolean().optional(),
});

const provider = z.object({
  instanceId: z.string(),
  driver: z.string(),
  displayName: z.string().optional(),
  enabled: z.boolean(),
  installed: z.boolean(),
  status: knownOrUnknown(["ready", "warning", "error", "disabled"]),
  availability: z.string().optional(),
  supportedRuntimeModes: tolerantArray(z.enum(RUNTIME_MODES)).optional(),
  models: tolerantArray(model),
});

export const serverConfig = z.object({
  environment: z.object({
    environmentId: z.string(),
    label: z.string(),
    serverVersion: z.string(),
  }),
  providers: tolerantArray(provider),
});

export type TServerConfig = z.infer<typeof serverConfig>;

export type TProvider = TServerConfig["providers"][number];
