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
