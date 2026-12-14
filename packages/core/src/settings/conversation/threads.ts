import { z } from "zod";

import { DEFAULT_IDLE_GAP_MINUTES, type IThreadPolicy } from "../../thread/policy.ts";
import { optionId } from "../option-id.ts";

const MAX_SPOKEN_RESULTS = 3;
const DEFAULT_SPOKEN_RESULTS = 2;

export const threadsSchema = z.object({
  policy: z
    .enum(["idle-gap", "always-new", "one-per-day", "pinned", "follow-t3"])
    .default("idle-gap" satisfies NonNullable<IThreadPolicy["policy"]>),
  idleGapMinutes: z.number().positive().default(DEFAULT_IDLE_GAP_MINUTES),
  pinnedThreadId: optionId.nullable().default(null),
  midRunSpeech: z
    .enum(["steer", "queue", "parallel"])
    .default("steer" satisfies NonNullable<IThreadPolicy["midRunSpeech"]>),
  searchScope: z.enum(["all-projects", "home-project"]).default("all-projects"),
  spokenResults: z.number().int().min(1).max(MAX_SPOKEN_RESULTS).default(DEFAULT_SPOKEN_RESULTS),
});
