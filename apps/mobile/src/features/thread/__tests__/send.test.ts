import { expect, test } from "bun:test";

import { deriveSend } from "../composer/send.ts";

test.each([
  [{ draft: false, sending: false, running: false }, "idle"],
  [{ draft: false, sending: false, running: true }, "stop"],
  [{ draft: true, sending: false, running: true }, "ready"],
  [{ draft: true, sending: true, running: false }, "sending"],
] as const)("%o → %s", (input, state) => {
  expect(deriveSend(input)).toBe(state);
});
