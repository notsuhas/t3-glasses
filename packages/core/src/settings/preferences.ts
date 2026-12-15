import { z } from "zod";

export const notificationsSchema = z.object({
  runFinished: z.boolean().default(true),
  needsApproval: z.boolean().default(true),
  listeningStopped: z.boolean().default(true),
});

export const privacySchema = z.object({
  diagnosticLogs: z.boolean().default(false),
});

export const developerSchema = z.object({
  debugLog: z.boolean().default(false),
});
