export type TRegistrationState = "unavailable" | "available" | "registering" | "registered";

export type TGlassesPermission = "camera" | "microphone";

export type TPermissionStatus = "granted" | "denied";

export interface IRegistrationRequest {
  requestId: string;
  protocolVersion: number;
}
