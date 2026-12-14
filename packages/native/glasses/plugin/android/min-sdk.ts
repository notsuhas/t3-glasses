import type { AndroidConfig } from "expo/config-plugins";

type TPropertiesItem = AndroidConfig.Properties.PropertiesItem;

const MIN_SDK_KEY = "android.minSdkVersion";

// DAT 1.1 needs Android 10 (API 29).
const DAT_MIN_SDK = 29;

export function raiseMinSdk(items: readonly TPropertiesItem[]): TPropertiesItem[] {
  const current = items.find((item) => item.type === "property" && item.key === MIN_SDK_KEY);
  const value = current?.type === "property" ? Number.parseInt(current.value, 10) : Number.NaN;

  if (value >= DAT_MIN_SDK) return [...items];

  const others = items.filter((item) => item !== current);

  return [...others, { type: "property", key: MIN_SDK_KEY, value: String(DAT_MIN_SDK) }];
}
