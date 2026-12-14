import { expect, test } from "bun:test";

import type { TStage } from "../stage.ts";
import { deriveVoiceStatus } from "../status.ts";

type TStatus = ReturnType<typeof deriveVoiceStatus>;

test.each<[TStage, boolean, TStatus]>([
  ["listening", false, { icon: "circle.fill", size: 7, tone: "blue" }],
  ["listening", true, { icon: "circle.fill", size: 7, tone: "sub" }],
  ["thinking", false, { icon: "sparkles", size: 15, tone: "sub" }],
  ["dispatched", true, { icon: "checkmark.circle.fill", size: 15, tone: "ok" }],
  ["speaking", true, { icon: "circle.fill", size: 7, tone: "violet" }],
  ["stopped", false, { icon: "circle.fill", size: 7, tone: "sub" }],
])("%s muted %s", (stage, muted, status) => {
  expect(deriveVoiceStatus(stage, muted)).toEqual(status);
});
