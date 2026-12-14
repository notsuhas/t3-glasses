import { describe, expect, test } from "bun:test";

import { deriveMicCheck } from "../check.ts";
import { type IMicPlanInput, type TMicPlan, deriveMicPlan } from "../plan.ts";

const BASE: IMicPlanInput = {
  listening: "glasses",
  turnActive: false,
  glassesConnected: true,
  glassesMicSilent: false,
};

describe("deriveMicPlan", () => {
  test.each<[string, Partial<IMicPlanInput>, TMicPlan]>([
    ["glasses listening opens HFP", {}, { open: true, source: "glasses" }],
    [
      "glasses gone falls back to phone",
      { glassesConnected: false },
      { open: true, source: "phone" },
    ],
    ["silent HFP falls back to phone", { glassesMicSilent: true }, { open: true, source: "phone" }],
    ["phone listening ignores glasses", { listening: "phone" }, { open: true, source: "phone" }],
    ["on demand stays closed when idle", { listening: "onDemand" }, { open: false }],
    [
      "on demand opens glasses for a turn",
      { listening: "onDemand", turnActive: true },
      { open: true, source: "glasses" },
    ],
  ])("%s", (_name, patch, expected) => {
    expect(deriveMicPlan({ ...BASE, ...patch })).toEqual(expected);
  });
});

describe("deriveMicCheck", () => {
  test.each<[readonly number[], ReturnType<typeof deriveMicCheck>]>([
    [[], "pending"],
    [[0, 0.0001], "pending"],
    [[0, 0.05], "ok"],
    [Array.from({ length: 99 }, () => 0), "pending"],
    [Array.from({ length: 100 }, () => 0), "silent"],
  ])("%j → %s", (levels, expected) => {
    expect(deriveMicCheck(levels)).toBe(expected);
  });
});
