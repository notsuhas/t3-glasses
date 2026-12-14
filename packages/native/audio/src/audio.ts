import type { NativeModule } from "expo";
import { requireNativeModule } from "expo";

import type { TAudioEvents } from "./events.ts";
import type { IAudioRoute, ICaptureOptions, TCaptureState } from "./mic/types.ts";
import type { IPlaybackChunk } from "./playback/types.ts";

export interface IPcmPlugin {
  pluginId: string;
  enabled: boolean;
}

declare class AudioModule extends NativeModule<TAudioEvents> {
  requestMicPermission(): Promise<boolean>;

  startCapture(options: ICaptureOptions): Promise<IAudioRoute>;

  stopCapture(): Promise<void>;

  getCaptureState(): Promise<TCaptureState>;

  getRoute(): Promise<IAudioRoute>;

  setJsPcmEnabled(enabled: boolean): Promise<void>;

  listPlugins(): Promise<IPcmPlugin[]>;

  setPluginEnabled(pluginId: string, enabled: boolean): Promise<void>;

  play(chunk: IPlaybackChunk): Promise<void>;

  finishUtterance(utteranceId: string): Promise<void>;

  stopPlayback(): Promise<void>;

  signalBargeIn(source: string): Promise<void>;

  deactivate(): Promise<void>;
}

export const audio = requireNativeModule<AudioModule>("NativeAudio");
