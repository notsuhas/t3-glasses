import { z } from "zod";

import type { TListeningMode } from "../../slots/index.ts";
import { optionId } from "../option-id.ts";

const MIN_VOICE_SPEED = 0.5;
const MAX_VOICE_SPEED = 2;

export const speechSchema = z.object({
  listeningMode: z
    .enum(["glasses", "phone", "on-demand"])
    .default("phone" satisfies TListeningMode),
  stt: optionId.default("speech-analyzer"),
  language: optionId.default("en-US"),
  tts: optionId.default("phone"),
  voiceId: optionId.nullable().default(null),
  speed: z.number().min(MIN_VOICE_SPEED).max(MAX_VOICE_SPEED).default(1),
  bargeIn: z.boolean().default(true),
  readCodeAloud: z.boolean().default(false),
  realtime: z.enum(["off", "openai", "gemini-live"]).default("off"),
});
