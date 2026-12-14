import type { NativeModule } from "expo";
import { requireNativeModule } from "expo";

import type { ISystemTrigger } from "./triggers/types.ts";

type TSystemEvents = {
  onTrigger: (trigger: ISystemTrigger) => void;
};

declare class SystemModule extends NativeModule<TSystemEvents> {
  drainTriggers(): Promise<ISystemTrigger[]>;

  // True while capture already runs, so Talk and Look can skip opening the app.
  setBackgroundReady(ready: boolean): Promise<void>;
}

export const system = requireNativeModule<SystemModule>("NativeSystem");
