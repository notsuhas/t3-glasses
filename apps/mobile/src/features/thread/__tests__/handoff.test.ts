import { expect, test } from "bun:test";

import { threads } from "../../../state/preview/data.ts";
import { finish, selectModel } from "../model.ts";

test("switching during a run preserves context and applies the model only once", () => {
  const active = threads.find((thread) => thread.id === "login");

  if (!active) throw new Error("Missing preview run");

  const target = { provider: "Codex", model: "GPT-5.4", effort: "high" };
  const queued = selectModel(active, target);

  expect(queued).toMatchObject({ provider: "Claude Code", status: "running", pending: target });

  const done = finish(queued, "done", "Tests passed");

  expect(done).toMatchObject({ ...target, id: active.id, prompt: active.prompt, status: "done" });
  expect(done.pending).toBeUndefined();

  const interrupted = selectModel(queued, { ...target, model: "GPT-5.4 mini" }, true);

  expect(interrupted).toMatchObject({ id: active.id, status: "cancelled", model: "GPT-5.4 mini" });
  expect(interrupted.pending).toBeUndefined();
});
