import { deleteItemAsync, getItemAsync, setItemAsync } from "expo-secure-store";

import { AppError } from "@repo/core/errors";

const SECRET_KEYS = {
  direct: "app.direct",
  "gemini-live": "app.gemini",
  openai: "app.openai",
} as const;

export type TSecret = keyof typeof SECRET_KEYS;

export async function readSecret(name: TSecret) {
  const value = await getItemAsync(SECRET_KEYS[name]);

  if (!value) throw new AppError("settings_invalid", "Missing API key");

  return value;
}

export async function hasSecret(name: TSecret) {
  return !!(await getItemAsync(SECRET_KEYS[name]));
}

export function saveSecret(name: TSecret, value: string) {
  return setItemAsync(SECRET_KEYS[name], value);
}

export function clearSecrets() {
  return Promise.all(Object.values(SECRET_KEYS).map((key) => deleteItemAsync(key)));
}
