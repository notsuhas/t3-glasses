export type TTriggerKind = "talk" | "look" | "stop" | "cancel";

export interface ISystemTrigger {
  kind: TTriggerKind;
  atMs: number;
}
