import "../../../__tests__/platform.ts";
import { expect, test } from "bun:test";

import { row, shell } from "../../../__tests__/fixture.ts";

const { threadRows } = await import("../../../state/streams/rows.ts");

test("thread lists share sorted rows and invalidate changed threads and renamed projects", () => {
  const newer = { ...row, id: "other", projectId: "other", updatedAt: "2026-04-02T10:10:00Z" };
  const initial = { ...shell, threads: [row, newer] };
  const rows = threadRows(initial);

  expect(rows.map((item) => item.id)).toEqual(["other", row.id]);
  expect(initial.threads[0]).toBe(row);
  expect(threadRows({ ...initial })).toBe(rows);

  const changed = threadRows({ ...initial, threads: [row, { ...newer, title: "Edited" }] });

  expect(changed[0]?.title).toBe("Edited");
  expect(changed[1]).toBe(rows[1]);

  const renamed = threadRows({
    ...initial,
    projects: shell.projects.map((project) => ({ ...project, title: "Renamed" })),
  });

  expect(renamed[1]?.project).toBe("Renamed");
  expect(renamed[0]).toBe(rows[0]);
});
