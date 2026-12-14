import { z } from "zod";

import { optionId } from "../option-id.ts";
import { httpAddress } from "./address.ts";

const DEFAULT_TOKEN_TTL_DAYS = 30;

const serverSchema = z.object({
  id: optionId,
  name: optionId,
  addresses: z.array(httpAddress).nonempty(),
  scopes: z.array(optionId).default([]),
  tokenExpiresAtMs: z.number().int().nonnegative().nullable().default(null),
});

export const connectionSchema = z
  .object({
    servers: z.array(serverSchema).default([]),
    activeServerId: optionId.nullable().default(null),
    tokenTtlDays: z.number().int().positive().default(DEFAULT_TOKEN_TTL_DAYS),
  })
  .refine(({ servers }) => new Set(servers.map(({ id }) => id)).size === servers.length, {
    path: ["servers"],
    message: "Server IDs must be unique",
  })
  .refine(
    ({ servers, activeServerId }) =>
      activeServerId === null || servers.some(({ id }) => id === activeServerId),
    { path: ["activeServerId"], message: "Active server is missing" },
  );
