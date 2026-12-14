export type { ICameraOptions, IGlassesImage, TCameraResolution } from "./camera/types.ts";

export type {
  IGlassesDevice,
  TDonState,
  TLinkState,
  TSessionErrorCode,
  TSessionState,
} from "./device/types.ts";

export type { ICapabilityError, TGlassesEvents } from "./events.ts";

export { glasses } from "./glasses.ts";
export { createPressDebouncer, type IPressDebouncer } from "./inputs/debouncer.ts";

export type { TCapturePress, TInputEvent, TInputSource } from "./inputs/types.ts";
export type { TMockAction } from "./mock/types.ts";

export type {
  IRegistrationRequest,
  TGlassesPermission,
  TPermissionStatus,
  TRegistrationState,
} from "./registration/types.ts";

export type { ITranscription, IVoiceInvocation } from "./voice/types.ts";
