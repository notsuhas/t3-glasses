import { z } from "zod";

export const notificationsSchema = z.object({
  runFinished: z.boolean().default(true),
  needsApproval: z.boolean().default(true),
  listeningStopped: z.boolean().default(true),
  dailySummary: z.boolean().default(false),
  dailySummaryTime: z.iso.time({ precision: -1 }).default("18:00"),
});

export const privacySchema = z.object({
  diagnosticLogs: z.boolean().default(false),
  shareLocation: z.boolean().default(false),
});

export const developerSchema = z.object({
  debugLog: z.boolean().default(false),
});
