import { z } from "zod";

import { DEFAULT_INSTRUCTIONS } from "../../instructions/index.ts";
import { hasValidInstructionVariables } from "../../instructions/template.ts";
import { optionId } from "../option-id.ts";

const DEFAULT_NAME = "Jarvis";
const DEFAULT_QUICK_ANSWER_SECONDS = 8;

export const assistantSchema = z.object({
  name: optionId.default(DEFAULT_NAME),
  userName: z.string().trim().default(""),
  wakePhrase: optionId.default(`Hey ${DEFAULT_NAME}`),
  globalInstructions: z
    .string()
    .refine(hasValidInstructionVariables, "Invalid instruction variables")
    .default(DEFAULT_INSTRUCTIONS),
  quickAnswerSeconds: z.number().positive().default(DEFAULT_QUICK_ANSWER_SECONDS),
  announceWhenDone: z.boolean().default(true),
  announcementDetail: z.enum(["summary", "full", "none"]).default("summary"),
});
