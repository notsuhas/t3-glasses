import type { IOptionInfo } from "@repo/core/slots";

// Proposed for @repo/core/slots: speech boundaries from the native PCM host, used for end of utterance.
export type TSpeechEvent = { kind: "start" } | { kind: "end" };

export interface IVadOptions {
  threshold?: number;
  silenceMs?: number;
  minSpeechMs?: number;
}

export interface IVadAdapter {
  describe(): IOptionInfo;
  watch(options: IVadOptions, signal: AbortSignal): AsyncIterable<TSpeechEvent>;
}
