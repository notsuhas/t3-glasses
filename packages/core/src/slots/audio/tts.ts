import type { IOptionInfo } from "../option.ts";

export interface IVoiceOptions {
  language: string;
  voiceId?: string;
  speed: number;
}

export interface ITtsAdapter {
  describe(): IOptionInfo;
  speak(text: string, options: IVoiceOptions, signal: AbortSignal): Promise<void>;
}
