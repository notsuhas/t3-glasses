import { z } from "zod";

import { BRAND } from "../../brand/index.ts";
import { optionId } from "../option-id.ts";

const modelSchema = z.object({
  providerId: optionId.nullable().default(null),
  modelId: optionId.nullable().default(null),
  effort: optionId.nullable().default(null),
});

export const brainSchema = z.object({
  agent: modelSchema.prefault({}),
  project: optionId.default(BRAND.name),
});
