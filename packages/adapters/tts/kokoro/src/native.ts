import type { NativeModule } from "expo";
import { requireNativeModule } from "expo";

import type { ISynthesisRequest } from "./speak.ts";

declare class KokoroTtsModule extends NativeModule {
  load(modelUri: string): Promise<void>;

  synthesize(request: ISynthesisRequest): Promise<void>;

  cancel(utteranceId: string): void;
}

// Must match the native module's Name.
export const kokoro = requireNativeModule<KokoroTtsModule>("KokoroTts");
