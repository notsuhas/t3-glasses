import { AppError } from "../errors/index.ts";
import { settingsSchema, type TSettings } from "./schema.ts";

export function parseSettings(input: unknown): TSettings | AppError {
  const result = settingsSchema.safeParse(input);

  return result.success ? result.data : new AppError("settings_invalid", "Check your settings.");
}
