import { expect, test } from "bun:test";

import { nativeColor } from "../color.ts";

test("converts rgba to the hex native plugins require", () => {
  expect(nativeColor("rgba(14,15,18,1)")).toBe("#0e0f12");
  expect(() => nativeColor("#0e0f12")).toThrow();
});
