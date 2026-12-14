import { expect, test } from "bun:test";

import { decodeExit } from "../exit.ts";
import { parseServerFrames } from "../frames.ts";

test("parses batched frames and drops unknown or broken ones", () => {
  const text = JSON.stringify([
    { _tag: "Chunk", requestId: 7, values: [{ kind: "synchronized" }] },
    { _tag: "Pong" },
    { _tag: "ClientProtocolError", error: {} },
    { _tag: "Exit", requestId: "8" },
  ]);

  expect(parseServerFrames(text)).toEqual([
    { _tag: "Chunk", requestId: "7", values: [{ kind: "synchronized" }] },
    { _tag: "Pong" },
  ]);

  expect(parseServerFrames("not json")).toEqual([]);
});

test.each([
  [
    { _tag: "Success", value: 1 },
    { kind: "success", value: 1 },
  ],
  [
    {
      _tag: "Failure",
      cause: [{ _tag: "Interrupt" }, { _tag: "Fail", error: { _tag: "Boom", message: "x" } }],
    },
    {
      kind: "failure",
      failure: { kind: "fail", tag: "Boom", error: { _tag: "Boom", message: "x" } },
    },
  ],
  [
    { _tag: "Failure", cause: [{ _tag: "Die", defect: "x" }] },
    { kind: "failure", failure: { kind: "die" } },
  ],
  [
    { _tag: "Failure", cause: [{ _tag: "Interrupt" }] },
    { kind: "failure", failure: { kind: "interrupt" } },
  ],
] as const)("decodes exit %#", (exit, outcome) => {
  const [frame] = parseServerFrames(JSON.stringify({ _tag: "Exit", requestId: 1, exit }));

  expect(frame?._tag === "Exit" ? decodeExit(frame.exit) : undefined).toEqual(outcome);
});
