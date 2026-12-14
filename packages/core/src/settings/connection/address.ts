import { z } from "zod";

export const httpAddress = z.url({ protocol: /^https?$/u }).refine((address) => {
  const url = new URL(address);

  return !url.username && !url.password && !url.search && !url.hash;
}, "Use a base address without credentials, a query, or a fragment");
