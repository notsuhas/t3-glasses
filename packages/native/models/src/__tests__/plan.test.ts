import { describe, expect, test } from "bun:test";

import { planFetch } from "../plan.ts";

const file = (name: string, bytes: number) => ({
  name,
  url: `https://x/${name}`,
  bytes,
  sha256: "",
});

describe("planFetch", () => {
  test.each([
    ["all present", [10, 20], []],
    ["missing", [null, 20], ["a"]],
    ["partial", [10, 5], ["b"]],
    ["none", [null, null], ["a", "b"]],
  ])("%s", (_name, sizes, expected) => {
    const files = [file("a", 10), file("b", 20)];

    expect(planFetch(files, sizes).map((entry) => entry.name)).toEqual(expected);
  });
});
