export type TRunState =
  | "dispatched"
  | "running"
  | "needs-you"
  | "finished"
  | "failed"
  | "cancelled";

export type TRunEvent =
  | { kind: "dispatched" | "running" | "cancelled" }
  | { kind: "needs-you"; prompt: string }
  | { kind: "finished" | "failed"; summary?: string; reply?: string };

export function deriveRunState(state: TRunState | undefined, event: TRunEvent): TRunState {
  if (state === "finished" || state === "failed" || state === "cancelled") return state;
  if (event.kind === "dispatched") return state ?? "dispatched";

  return event.kind;
}
