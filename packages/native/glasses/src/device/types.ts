export type TLinkState = "disconnected" | "connecting" | "connected";

export type TDonState = "unknown" | "doffed" | "donned";

export type THingeState = "unknown" | "open" | "closed";

export type TChargingState = "unknown" | "charging" | "notCharging";

export type TThermalLevel =
  | "unknown"
  | "none"
  | "light"
  | "moderate"
  | "severe"
  | "critical"
  | "emergency"
  | "shutdown";

export interface IGlassesDevice {
  deviceId: string;
  name: string;
  model: string;
  linkState: TLinkState;
  donState: TDonState;
  hingeState: THingeState;
  chargingState: TChargingState;
  thermalLevel: TThermalLevel;
  batteryLevel: number | null;
}

export type TSessionState = "idle" | "starting" | "started" | "paused" | "stopping" | "stopped";

export type TSessionErrorCode =
  | "noEligibleDevice"
  | "notRegistered"
  | "sessionAlreadyStopped"
  | "sessionAlreadyExists"
  | "sessionIdle"
  | "capabilityAlreadyActive"
  | "capabilityNotFound"
  | "thermalCritical"
  | "thermalEmergency"
  | "peakPowerShutdown"
  | "batteryCritical"
  | "datAppOnTheGlassesUpdateRequired"
  | "dwaUnavailable"
  | "insufficientSDKVersion"
  | "dwaOutOfStuRange"
  | "unexpectedError";
