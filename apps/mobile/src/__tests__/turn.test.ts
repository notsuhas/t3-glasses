import "./platform.ts";
import { beforeEach, expect, mock, test } from "bun:test";

import { AppError } from "@repo/core/errors";
import type { TTranscript } from "@repo/core/slots";

let heard: TTranscript[] = [];

let holds = false;

let spoken: string[] = [];

await mock.module("../state/speech/speech.ts", () => ({
  hush: () => undefined,
  reply: async (text: string) => {
    spoken.push(text);
  },
  listen: async (
    _engine: string,
    _language: string,
    _mic: AbortSignal,
    signal: AbortSignal,
    onTranscript: (transcript: TTranscript) => void,
  ) => {
    for (const transcript of heard) onTranscript(transcript);

    if (holds && !signal.aborted)
      await new Promise((resolve) => signal.addEventListener("abort", resolve));
  },
}));

await mock.module("../state/speech/realtime.ts", () => ({ converse: async () => undefined }));

await mock.module("../state/speech/direct.ts", () => ({ answer: async () => "" }));

const { runTurn } = await import("../state/speech/turn.ts");
const { useDevice } = await import("../state/native/device.ts");

beforeEach(() => {
  heard = [];
  holds = false;
  spoken = [];
});

test("a final transcript is sent once, then acknowledged with the mic closed", async () => {
  heard = [
    { kind: "partial", text: "fix the" },
    { kind: "final", text: "fix the login test " },
  ];

  holds = true;

  const send = mock(async (_prompt: string, _look: boolean) => undefined);

  await runTurn(true, send);

  expect(send.mock.calls).toEqual([["fix the login test", true]]);
  expect(spoken).toEqual(["On it."]);
  expect(useDevice.getState().talking).toBe(false);
});

test("a pause sends what was heard so far", async () => {
  heard = [{ kind: "partial", text: "check the build" }];
  holds = true;

  const send = mock(async (_prompt: string, _look: boolean) => undefined);

  await runTurn(false, send);

  expect(send.mock.calls).toEqual([["check the build", false]]);
});

test("silence sends nothing and says so", async () => {
  const send = mock(async (_prompt: string, _look: boolean) => undefined);

  await runTurn(false, send);

  expect(send).not.toHaveBeenCalled();
  expect(spoken).toEqual(["I didn't catch that."]);
});

test("an unreachable server is spoken, not swallowed", async () => {
  heard = [{ kind: "final", text: "ship it" }];

  await runTurn(false, async () => {
    throw new AppError("t3_unreachable", "Offline");
  });

  expect(spoken).toEqual(["I can't reach T3 right now."]);
  expect(useDevice.getState().talking).toBe(false);
});
