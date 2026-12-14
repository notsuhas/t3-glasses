import type { IThread } from "../../thread/model.ts";

export type TDot = "running" | "attention" | "online" | "connecting" | "offline";

export function threadDot(status: IThread["status"]): "running" | "attention" | undefined {
  if (status === "running") return "running";

  if (status === "needsApproval") return "attention";

  return undefined;
}

export function serverDot(connected: boolean, status: string): TDot {
  if (connected) return "online";

  return status === "connecting" || status === "waiting" ? "connecting" : "offline";
}
