import { z } from "zod";

import { optionId } from "../option-id.ts";

const realtimeProviderSchema = z.object({
  credentialId: optionId.nullable().default(null),
  voice: optionId.nullable().default(null),
});

export const realtimeSchema = z.object({
  mode: z.enum(["off", "gemini-live", "openai-realtime"]).default("off"),
  geminiLive: realtimeProviderSchema.prefault({}),
  openAiRealtime: realtimeProviderSchema.prefault({}),
});
