import { describe, expect, test } from "bun:test";

import { checkCommitMessage } from "../check.ts";

const CASES: [string, string, boolean][] = [
  ["plain type", "feat: add pairing", true],
  ["scope", "fix(t3-client): ack every chunk", true],
  ["body after blank line", "docs: update setup\n\nMore detail.", true],
  ["breaking with footer", "feat(core)!: rename slots\n\nBREAKING CHANGE: slot ids changed", true],
  ["merge commit", "Merge branch 'main' into feature", true],
  ["fixup", "fixup! feat: add pairing", true],
  ["git comments ignored", "chore: tidy\n# Please enter the commit message", true],
  ["missing type", "add pairing", false],
  ["unknown type", "feature: add pairing", false],
  ["uppercase type", "Feat: add pairing", false],
  ["empty subject", "feat: ", false],
  ["no blank line", "feat: add pairing\nbody", false],
  ["breaking without footer", "feat!: rename slots", false],
  ["too long", `feat: ${"x".repeat(100)}`, false],
];

describe("checkCommitMessage", () => {
  test.each(CASES)("%s", (_name, message, ok) => {
    expect(checkCommitMessage(message).ok).toBe(ok);
  });
});
