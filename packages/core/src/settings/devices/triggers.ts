import { z } from "zod";

import { optionId } from "../option-id.ts";

const DEFAULT_WAKE_SENSITIVITY = 0.5;

export const triggersSchema = z.object({
  wakeWord: z.boolean().default(true),
  wakeWordEngine: optionId.default("open-wake-word"),
  wakeWordModel: optionId.nullable().default(null),
  wakeSensitivity: z.number().min(0).max(1).default(DEFAULT_WAKE_SENSITIVITY),
  heyMeta: z.boolean().default(true),
  captureButton: z.boolean().default(false),
  touchpadDoubleTap: z.boolean().default(false),
  actionButton: z.boolean().default(true),
  inApp: z.boolean().default(true),
});
