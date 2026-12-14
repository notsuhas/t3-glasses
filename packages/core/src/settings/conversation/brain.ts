import { z } from "zod";

import { BRAND } from "../../brand/index.ts";
import { httpAddress } from "../connection/address.ts";
import { optionId } from "../option-id.ts";

const modelSchema = z.object({
  providerId: optionId.nullable().default(null),
  modelId: optionId.nullable().default(null),
  effort: optionId.nullable().default(null),
});

const directModelSchema = z.object({
  baseUrl: httpAddress.nullable().default(null),
  credentialId: optionId.nullable().default(null),
  model: optionId.nullable().default(null),
});

export const brainSchema = z.object({
  agent: modelSchema.prefault({}),
  project: optionId.default(BRAND.name),
  directModel: directModelSchema.prefault({}),
  quickQuestionRouting: z.enum(["agent", "direct-model"]).default("agent"),
  searchRerank: z.boolean().default(false),
});
