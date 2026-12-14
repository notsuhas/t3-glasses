import { createMMKV, useMMKVBoolean } from "react-native-mmkv";

import { setHapticsEnabled } from "../../../ui/motion/haptics.ts";

const key = "enabled";
const storage = createMMKV({ id: "app.haptics" });

setHapticsEnabled(storage.getBoolean(key) ?? true);

export function useHapticPreference() {
  const [enabled] = useMMKVBoolean(key, storage);

  return enabled ?? true;
}

export function setHapticPreference(enabled: boolean) {
  storage.set(key, enabled);
  setHapticsEnabled(enabled);
}
