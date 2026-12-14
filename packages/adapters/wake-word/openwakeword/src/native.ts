import type { NativeModule } from "expo";
import { requireNativeModule } from "expo";

import type { IWakeLoad } from "./detect.ts";

declare class OpenWakeWordModule extends NativeModule {
  load(config: IWakeLoad): Promise<void>;

  unload(): Promise<void>;
}

// Must match the native consumer's pluginId.
export const PLUGIN_ID = "openwakeword";

export const openWakeWord = requireNativeModule<OpenWakeWordModule>("OpenWakeWord");
