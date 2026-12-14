import type { TCameraState } from "./camera/types.ts";
import type { IGlassesDevice, TSessionErrorCode, TSessionState } from "./device/types.ts";
import type { TInputEvent, TInputsState } from "./inputs/types.ts";
import type { IRegistrationRequest, TRegistrationState } from "./registration/types.ts";
import type { ITranscription, IVoiceInvocation, TSpeechState } from "./voice/types.ts";

export type TGlassesCapability = "camera" | "inputs" | "speech" | "voice";

export interface ICapabilityError {
  capability: TGlassesCapability;
  code: string;
  message: string;
}

export type TGlassesEvents = {
  onRegistrationState: (event: { state: TRegistrationState }) => void;
  onRegistrationRequest: (event: IRegistrationRequest) => void;
  onDevices: (event: { devices: IGlassesDevice[] }) => void;
  onDeviceState: (event: IGlassesDevice) => void;
  onSessionState: (event: { state: TSessionState }) => void;
  onSessionError: (event: { code: TSessionErrorCode; message: string }) => void;
  onCameraState: (event: { state: TCameraState }) => void;
  onInputsState: (event: { state: TInputsState }) => void;
  onInputsReattached: (event: { reason: "donned" | "resumed" }) => void;
  onInput: (event: TInputEvent) => void;
  onSpeechState: (event: { state: TSpeechState }) => void;
  onTranscription: (event: ITranscription) => void;
  onVoiceInvocation: (event: IVoiceInvocation) => void;
  onCapabilityError: (event: ICapabilityError) => void;
};
