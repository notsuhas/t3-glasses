import type { IOptionInfo } from "../option.ts";
import type { IPcmFrame } from "./pcm.ts";

export type TTranscript = { kind: "partial" | "final"; text: string };

export interface ISttAdapter {
  describe(): IOptionInfo;
  transcribe(
    frames: AsyncIterable<IPcmFrame>,
    language: string,
    signal: AbortSignal,
  ): AsyncIterable<TTranscript>;
}
