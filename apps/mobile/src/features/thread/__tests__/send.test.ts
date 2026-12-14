import { expect, test } from "bun:test";

import { deriveSend } from "../composer/send.ts";

test.each([
  [{ draft: false, sending: false, running: false, voice: false }, "idle"],
  [{ draft: false, sending: false, running: false, voice: true }, "voice"],
  [{ draft: false, sending: false, running: true, voice: true }, "stop"],
  [{ draft: true, sending: false, running: true, voice: true }, "ready"],
  [{ draft: true, sending: true, running: false, voice: false }, "sending"],
] as const)("%o → %s", (input, state) => {
  expect(deriveSend(input)).toBe(state);
});
