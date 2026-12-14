import { expect, test } from "bun:test";

import { dotGeometry } from "../geometry.ts";

test("the pager keeps six-point gaps and a fixed footprint during a swipe or reversal", () => {
  for (const page of [0, 0.25, 1.5, 2, 0.75]) {
    const first = dotGeometry(0, page);
    const middle = dotGeometry(1, page);
    const last = dotGeometry(2, page);

    expect(first.shift).toBe(0);
    expect(12 + middle.shift - first.width).toBe(6);
    expect(12 + last.shift - middle.shift - middle.width).toBe(6);
    expect(24 + last.shift + last.width).toBe(36);
  }
});
