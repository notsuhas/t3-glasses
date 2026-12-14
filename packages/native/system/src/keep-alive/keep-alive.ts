import { type IKeepAliveOptions, type IKeepAlivePlan, planKeepAlive } from "./options.ts";

interface IKeepAliveNative {
  readonly appName: string;
  requestNotificationPermission(): Promise<boolean>;
  armKeepAlive(plan: IKeepAlivePlan): Promise<boolean>;
  disarmKeepAlive(): Promise<void>;
}

// arm resolves false when notifications aren't allowed, so the app can ask or explain.
export function createKeepAlive(native: IKeepAliveNative) {
  return {
    requestPermission: () => native.requestNotificationPermission(),
    arm: (options: IKeepAliveOptions) =>
      native.armKeepAlive(planKeepAlive(options, native.appName)),
    disarm: () => native.disarmKeepAlive(),
  };
}
