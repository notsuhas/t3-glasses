import { expect, test } from "bun:test";

import { arrived, follow, settleTarget } from "../settle.ts";

test("a release snaps by fling, then distance, then the nearest side", () => {
  const cases: [number, number, number, 0 | 1][] = [
    [20, 900, 0.06, 1],
    [-20, -900, 0.94, 0],
    [80, 0, 0.23, 1],
    [80, -120, 0.23, 0],
    [30, 200, 0.4, 0],
    [-30, -200, 0.6, 1],
    [4, 2000, 0.01, 0],
  ];

  for (const [translation, velocity, progress, target] of cases)
    expect(settleTarget(translation, velocity, progress)).toBe(target);
});

test("dragging past open resists and never past closed", () => {
  expect(follow(-0.2)).toBe(0);
  expect(follow(0.5)).toBe(0.5);
  expect(follow(1.4)).toBeLessThan(1.2);
  expect(follow(3)).toBeLessThan(1.6);
});

test("landing fires once the frame reaches or crosses its target, from either side", () => {
  expect(arrived(0.97, 1.01, 1)).toBe(true);
  expect(arrived(1.08, 1, 1)).toBe(true);
  expect(arrived(0.02, -0.01, 0)).toBe(true);
  expect(arrived(0.9, 0.95, 1)).toBe(false);
  expect(arrived(1, 1.01, 1)).toBe(false);
  expect(arrived(0.4, 1, -1)).toBe(false);
});
