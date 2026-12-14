import type { IOptionInfo } from "../option.ts";
import type { IPcmFrame } from "./pcm.ts";

export type TListeningMode = "glasses" | "phone" | "on-demand";

export type TMicSource = "glasses" | "phone";

export interface IListeningAdapter {
  describe(): IOptionInfo;
  open(source: TMicSource, signal: AbortSignal): AsyncIterable<IPcmFrame>;
}
