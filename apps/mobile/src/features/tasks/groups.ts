import type { IThread } from "../thread/model.ts";

export function deriveTaskGroups(threads: readonly IThread[]) {
  const active: IThread[] = [];
  const today: IThread[] = [];
  const earlier: IThread[] = [];

  for (const thread of threads) {
    if (thread.status === "running" || thread.status === "needsApproval") active.push(thread);
    else if (thread.status !== "idle") {
      if (thread.group === "today") today.push(thread);
      else earlier.push(thread);
    }
  }

  return { active, history: [...today, ...earlier], todayCount: today.length };
}
