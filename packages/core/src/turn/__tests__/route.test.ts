import { expect, test } from "bun:test";

import { deriveTurnRoute, type TTurnRoute } from "../index.ts";

type TRealtime = "off" | "openai" | "gemini-live";

type TDirect = { baseUrl: string | null; model: string | null };

const ready = { baseUrl: "https://models.test/v1", model: "small" };
const unset = { baseUrl: null, model: "small" };
const direct: TTurnRoute = { kind: "direct", ...ready };

test.each<[TRealtime, "t3" | "direct", TDirect, boolean, TTurnRoute]>([
  ["off", "t3", ready, false, { kind: "t3" }],
  ["off", "direct", ready, false, direct],
  ["off", "direct", ready, true, { kind: "t3" }],
  ["off", "direct", unset, false, { kind: "t3" }],
  ["openai", "direct", ready, false, { kind: "realtime", engine: "openai" }],
  ["gemini-live", "t3", unset, true, { kind: "realtime", engine: "gemini-live" }],
])("realtime %s, answers %s, case %#", (realtime, answers, settings, look, expected) => {
  expect(
    deriveTurnRoute({ speech: { realtime }, brain: { answers, direct: settings } }, look),
  ).toEqual(expected);
});
