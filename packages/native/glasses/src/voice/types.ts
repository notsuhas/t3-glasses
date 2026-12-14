export interface IVoiceInvocation {
  invocationId: string;
  deviceId: string;
}

export interface ITranscription {
  text: string;
  isFinal: boolean;
  confidence: number;
}

export type TSpeechState = "starting" | "started" | "stopping" | "stopped";
