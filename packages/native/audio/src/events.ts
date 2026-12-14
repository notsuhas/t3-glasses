import type { IAudioRoute, TCaptureState, TMicSource } from "./mic/types.ts";
import type { TPlaybackEnd } from "./playback/types.ts";

export type TInterruption =
  | { phase: "began" }
  | { phase: "ended"; resumed: boolean }
  | { phase: "reset"; resumed: boolean };

export interface IPcmEvent {
  pcmBase64: string;
  sampleRate: number;
  frames: number;
  sequence: number;
}

export type TAudioEvents = {
  onRouteChange: (event: IAudioRoute & { reason: string }) => void;
  onInterruption: (event: TInterruption) => void;
  onCaptureState: (event: { state: TCaptureState; source: TMicSource | null }) => void;
  onCaptureLevel: (event: { rms: number; source: TMicSource }) => void;
  onPcm: (event: IPcmEvent) => void;
  onPlaybackStart: (event: { utteranceId: string }) => void;
  onPlaybackEnd: (event: { utteranceId: string; reason: TPlaybackEnd }) => void;
  onPlaybackLevel: (event: { rms: number }) => void;
  onBargeIn: (event: { source: string }) => void;
  onPluginEvent: (event: { pluginId: string; name: string; body: Record<string, unknown> }) => void;
};
