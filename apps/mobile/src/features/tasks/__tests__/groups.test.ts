import { expect, test } from "bun:test";

import type { IThread } from "../../thread/model.ts";
import { deriveTaskGroups } from "../groups.ts";

const task: IThread = {
  id: "run",
  title: "Review",
  project: "Docs",
  provider: "agent",
  model: "model",
  effort: "",
  time: "",
  duration: "",
  group: "yesterday",
  status: "needsApproval",
  prompt: "",
  summary: "",
};

test("an older approval stays active until answered and moves once into history", () => {
  const completed = { ...task, id: "other", status: "done", group: "today" } satisfies IThread;
  const idle = { ...task, id: "empty", status: "idle" } satisfies IThread;
  const before = deriveTaskGroups([task, idle, completed]);

  expect(before.active).toEqual([task]);
  expect(before.history).toEqual([completed]);

  const denied = { ...task, status: "denied" } satisfies IThread;
  const after = deriveTaskGroups([denied, idle, completed]);

  expect(after.active).toEqual([]);
  expect(after.history).toEqual([completed, denied]);
  expect(after.todayCount).toBe(1);
});
