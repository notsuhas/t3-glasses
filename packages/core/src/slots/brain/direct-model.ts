import type { IOptionInfo } from "../option.ts";

export interface IDirectModelRequest {
  text: string;
  instructions: string;
}

export interface IDirectModelAdapter {
  describe(): IOptionInfo;
  answer(request: IDirectModelRequest, signal: AbortSignal): AsyncIterable<string>;
}
