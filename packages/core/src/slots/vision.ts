import type { IOptionInfo } from "./option.ts";

export interface ILookFrame {
  bytes: Uint8Array;
  mimeType: string;
  width: number;
  height: number;
}

export interface IVisionOptions {
  resolution: "720p" | "1080p" | "full";
  streamOverWifi: boolean;
}

export interface IVisionAdapter {
  describe(): IOptionInfo;
  warm(): Promise<void>;
  capture(options: IVisionOptions, signal: AbortSignal): Promise<ILookFrame>;
  stream?(options: IVisionOptions, signal: AbortSignal): AsyncIterable<ILookFrame>;
}
