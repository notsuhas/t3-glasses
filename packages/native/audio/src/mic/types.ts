export type TMicSource = "glasses" | "phone";

export type TListeningMode = "glasses" | "phone" | "onDemand";

export type TAudioPort =
  | "bluetoothHFP"
  | "bluetoothA2DP"
  | "bluetoothLE"
  | "builtInMic"
  | "builtInSpeaker"
  | "builtInReceiver"
  | "wired"
  | "other";

export interface IAudioPort {
  port: TAudioPort;
  name: string;
}

export interface IAudioRoute {
  inputs: IAudioPort[];
  outputs: IAudioPort[];
}

export interface ICaptureOptions {
  source: TMicSource;
  voiceProcessing: boolean;
}

export type TCaptureState = "stopped" | "running";
