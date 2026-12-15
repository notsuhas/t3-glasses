import type { IPcmFrame } from "../audio/pcm.ts";
import type { IOptionInfo } from "../option.ts";
import type { ILookFrame } from "../vision.ts";
import type { IDispatchReceipt } from "./brain.ts";

export interface IRealtimeTools {
  look(signal: AbortSignal): Promise<ILookFrame>;
  askT3(text: string, signal: AbortSignal): Promise<Pick<IDispatchReceipt, "threadId">>;
}

export interface IRealtimeAdapter {
  describe(): IOptionInfo;
  converse(
    audio: AsyncIterable<IPcmFrame>,
    tools: IRealtimeTools,
    signal: AbortSignal,
  ): AsyncIterable<IPcmFrame>;
}
