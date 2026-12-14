import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";

import { BRAND } from "@repo/core/brand";

const LocalConfig = z.object({
  appleTeamId: z.string().optional(),
  androidPackage: z.string().optional(),
  bundleIdentifier: z.string().default("com.example." + BRAND.slug),
  metaAppId: z.string().default("0"),
  metaClientToken: z.string().default(""),
  appLinkScheme: z.string().default(BRAND.slug),
});

type TLocalConfig = z.infer<typeof LocalConfig>;

const LOCAL_CONFIG_FILE = "local.config.json";

export function readLocalConfig(root = process.cwd()): TLocalConfig {
  const path = join(root, LOCAL_CONFIG_FILE);
  const raw: unknown = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : {};

  return LocalConfig.parse(raw);
}
