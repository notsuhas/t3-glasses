export type TStatus = "idle" | "busy" | "done" | "error";

export type TGrant = "unknown" | "asking" | "granted" | "denied";

type TExit = "leave" | "finish" | "next";

type TConnectAction = "continue" | "connect" | "paste" | "busy";

type TAccessAction = "allow" | "busy" | "continue";

const COMMIT_DISTANCE = 0.35;
const PROJECTION = 0.2;

export function deriveEntry(persisted: number, requested: string | undefined, total: number) {
  const repeat = persisted >= total;
  const wanted = repeat ? Number(requested ?? 0) : persisted;
  const index = Number.isInteger(wanted) ? Math.min(Math.max(wanted, 0), total - 1) : 0;

  return { index, repeat };
}

export function deriveExit(index: number, repeat: boolean, total: number): TExit {
  if (repeat) return "leave";

  return index >= total - 1 ? "finish" : "next";
}

export function deriveStep(index: number, direction: 1 | -1, skipped: number[]): number {
  const next = index + direction;

  return skipped.includes(next) ? deriveStep(next, direction, skipped) : next;
}

export function deriveProgress(index: number, total: number) {
  return total > 1 ? index / (total - 1) : 1;
}

export function deriveSwipeCommit(translation: number, velocity: number, width: number) {
  "worklet";

  return translation + velocity * PROJECTION > width * COMMIT_DISTANCE;
}

export function deriveConnectAction(
  paired: boolean,
  link: string,
  status: TStatus,
): TConnectAction {
  if (status === "busy") return "busy";

  if (paired) return "continue";

  return link.trim() ? "connect" : "paste";
}

export function deriveAccessAction(grants: TGrant[]): TAccessAction {
  if (grants.includes("asking")) return "busy";

  return grants.includes("unknown") ? "allow" : "continue";
}

export function deriveProjectReady(demo: boolean, projects: string[], project: string) {
  if (demo) return project.trim() !== "";

  return projects.length === 0 || projects.includes(project);
}
