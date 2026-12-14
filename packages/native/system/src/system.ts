import type { NativeModule } from "expo";
import { requireNativeModule } from "expo";

import type { IKeepAlivePlan } from "./keep-alive/options.ts";
import type { ISystemTrigger } from "./triggers/types.ts";

type TSystemEvents = {
  onTrigger: (trigger: ISystemTrigger) => void;
};

declare class SystemModule extends NativeModule<TSystemEvents> {
  // Bundle display name on iOS, application label on Android.
  readonly appName: string;

  drainTriggers(): Promise<ISystemTrigger[]>;

  // True while capture already runs, so Talk and Look can skip opening the app.
  setBackgroundReady(ready: boolean): Promise<void>;

  requestNotificationPermission(): Promise<boolean>;

  armKeepAlive(plan: IKeepAlivePlan): Promise<boolean>;

  disarmKeepAlive(): Promise<void>;
}

export const system = requireNativeModule<SystemModule>("NativeSystem");
