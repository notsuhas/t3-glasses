import { z } from "zod";

import { nullableString, tolerantArray } from "./tolerant.ts";

export const launchResult = z.object({
  threadId: z.string(),
  resumed: z.boolean(),
  sequence: z.number().optional(),
});

export const dispatchResult = z.object({ sequence: z.number() });

export const uploadUrlResult = z.object({
  attachmentId: z.string(),
  relativeUrl: z.string().startsWith("/"),
});

const searchMatch = z.object({
  threadId: z.string(),
  projectId: z.string(),
  source: z.string(),
  snippet: z.string(),
  messageCreatedAt: nullableString,
  quality: z.number().optional(),
});

export type TSearchMatch = z.infer<typeof searchMatch>;

export const searchResult = z.object({ matches: tolerantArray(searchMatch) });
