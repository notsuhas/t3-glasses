import { z } from "zod";

import { BRAND } from "../../brand/index.ts";
import { DEFAULT_INSTRUCTIONS } from "../../instructions/index.ts";
import { hasValidInstructionVariables } from "../../instructions/template.ts";
import { optionId } from "../option-id.ts";

const DEFAULT_NAME = "Jarvis";
const DEFAULT_QUICK_ANSWER_SECONDS = 8;

export const assistantSchema = z.object({
  name: optionId.default(DEFAULT_NAME),
  userName: z.string().trim().default(""),
  wakePhrase: optionId.default(`Hey ${DEFAULT_NAME}`),
  heyMetaAppName: optionId.default(BRAND.name),
  globalInstructions: z
    .string()
    .refine(hasValidInstructionVariables, "Invalid instruction variables")
    .default(DEFAULT_INSTRUCTIONS),
  replyStyle: z.enum(["dispatch-and-report", "wait-and-answer"]).default("dispatch-and-report"),
  quickAnswerSeconds: z.number().positive().default(DEFAULT_QUICK_ANSWER_SECONDS),
  spokenLength: z.enum(["short", "medium", "full"]).default("short"),
  announceWhenDone: z.boolean().default(true),
  announcementDetail: z.enum(["summary", "full", "none"]).default("summary"),
  confirmCancel: z.boolean().default(true),
});
