import type { TThreadTarget } from "../../thread/target.ts";
import type { IOptionInfo } from "../option.ts";
import type { ILookFrame } from "../vision.ts";

export interface IDispatchRequest {
  target: TThreadTarget;
  text: string;
  frame?: ILookFrame;
}

export interface IDispatchReceipt {
  threadId: string;
  runId: string;
}

export interface IBrainAdapter {
  describe(): IOptionInfo;
  dispatch(request: IDispatchRequest, signal: AbortSignal): Promise<IDispatchReceipt>;
}
