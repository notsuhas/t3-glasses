import { z } from "zod";

import type { IVisionOptions } from "../../slots/index.ts";
import { optionId } from "../option-id.ts";

export const glassesSchema = z.object({
  deviceId: optionId.nullable().default(null),
  micSource: z.enum(["glasses", "phone", "auto"]).default("auto"),
  photoResolution: z
    .enum(["720p", "1080p", "full"])
    .default("1080p" satisfies IVisionOptions["resolution"]),
  sessionBehavior: z.enum(["while-needed", "always"]).default("while-needed"),
  mock: z.boolean().default(false),
});
