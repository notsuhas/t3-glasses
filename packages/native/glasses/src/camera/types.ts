export type TCameraResolution = "low" | "medium" | "high";

export type TCameraFrameRate = 2 | 7 | 15 | 24 | 30;

export type TCameraState = "starting" | "started" | "stopping" | "stopped";

export interface ICameraOptions {
  resolution: TCameraResolution;
  frameRate: TCameraFrameRate;
}

export interface IGlassesImage {
  uri: string;
  width: number;
  height: number;
}
