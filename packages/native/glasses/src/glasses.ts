import type { NativeModule } from "expo";
import { requireNativeModule } from "expo";

import type { ICameraOptions, IGlassesImage } from "./camera/types.ts";
import type { IGlassesDevice, TSessionState } from "./device/types.ts";
import type { TGlassesEvents } from "./events.ts";
import type { TInputSource } from "./inputs/types.ts";
import type { TMockAction } from "./mock/types.ts";
import type {
  IRegistrationRequest,
  TGlassesPermission,
  TPermissionStatus,
  TRegistrationState,
} from "./registration/types.ts";
import type { IVoiceInvocation } from "./voice/types.ts";

declare class GlassesModule extends NativeModule<TGlassesEvents> {
  configure(): Promise<void>;

  // Feed every URL the app receives (initial and later); DAT ignores ones that aren't its callback.
  handleUrl(url: string): Promise<boolean>;

  getRegistrationState(): Promise<TRegistrationState>;

  startRegistration(): Promise<void>;

  startUnregistration(): Promise<void>;

  getPendingRegistrationRequests(): Promise<IRegistrationRequest[]>;

  respondToRegistrationRequest(
    requestId: string,
    accept: boolean,
    returnToMetaAI: boolean,
  ): Promise<void>;

  getPermission(permission: TGlassesPermission): Promise<TPermissionStatus>;

  requestPermission(permission: TGlassesPermission): Promise<TPermissionStatus>;

  getDevices(): Promise<IGlassesDevice[]>;

  startSession(deviceId: string | null): Promise<void>;

  stopSession(): Promise<void>;

  pauseSession(): Promise<void>;

  resumeSession(): Promise<void>;

  getSessionState(): Promise<TSessionState>;

  warmCamera(options: ICameraOptions): Promise<void>;

  coolCamera(): Promise<void>;

  captureFrame(options: ICameraOptions): Promise<IGlassesImage>;

  capturePhoto(options: ICameraOptions): Promise<IGlassesImage>;

  // An empty list means every source to DAT, so native rejects it; skip addInputs instead.
  addInputs(sources: TInputSource[]): Promise<void>;

  removeInputs(): Promise<void>;

  startSpeech(): Promise<void>;

  stopSpeech(): Promise<void>;

  startVoiceInvocations(deviceId: string): Promise<void>;

  stopVoiceInvocations(): Promise<void>;

  respondToVoiceInvocation(
    invocationId: string,
    success: boolean,
    output: string | null,
  ): Promise<boolean>;

  getPendingVoiceInvocations(): Promise<IVoiceInvocation[]>;

  setMockEnabled(enabled: boolean): Promise<void>;

  pairMockGlasses(): Promise<string>;

  simulateMock(deviceId: string, action: TMockAction): Promise<void>;
}

export const glasses = requireNativeModule<GlassesModule>("NativeGlasses");
