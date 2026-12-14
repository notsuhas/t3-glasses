import type { IOptionInfo } from "../option.ts";

export type TTriggerSource =
  | "wake-word"
  | "hey-meta"
  | "capture-button"
  | "touchpad"
  | "action-button"
  | "in-app";

export interface ITriggerEvent {
  source: TTriggerSource;
  kind: "talk" | "look" | "stop" | "cancel";
}

export interface ITriggerAdapter {
  describe(): IOptionInfo;
  events(signal: AbortSignal): AsyncIterable<ITriggerEvent>;
}
