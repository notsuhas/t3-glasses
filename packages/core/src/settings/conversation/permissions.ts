import { z } from "zod";

const DEFAULT_APPROVAL_TIMEOUT_SECONDS = 60;

export const permissionsSchema = z.object({
  launchMode: z.enum(["approval-required", "auto-accept-edits", "auto"]).default("auto"),
  dangerousMode: z.boolean().default(false),
  approvalTimeoutSeconds: z.number().int().positive().default(DEFAULT_APPROVAL_TIMEOUT_SECONDS),
  unansweredApprovals: z.enum(["stay-pending", "decline"]).default("stay-pending"),
  confirmCrossProject: z.boolean().default(true),
});
