import type { NativeModule } from "expo";
import { requireNativeModule } from "expo";

import type { IGateConfig } from "./config.ts";

declare class SileroVadModule extends NativeModule {
  load(config: IGateConfig): Promise<void>;

  unload(): Promise<void>;
}

// Must match the native consumer's pluginId.
export const PLUGIN_ID = "silero-vad";

export const sileroVad = requireNativeModule<SileroVadModule>("SileroVad");
