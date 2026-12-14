import type { IOptionInfo } from "../option.ts";
import type { IPcmFrame } from "./pcm.ts";

export interface IWakeWordOptions {
  phrase: string;
  sensitivity: number;
  modelId?: string;
}

export interface IWakeWordAdapter {
  describe(): IOptionInfo;
  detect(
    frames: AsyncIterable<IPcmFrame>,
    options: IWakeWordOptions,
    signal: AbortSignal,
  ): AsyncIterable<void>;
}
