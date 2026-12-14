import { describe, expect, test } from "bun:test";

import type { TPlaybackEnd } from "@repo/native-audio";

import { speakChunks, type ISpeakPorts } from "../speak.ts";

const REQUEST = { utteranceId: "u1", chunks: [[0, 43, 0]], voiceUri: "voice", speed: 1 };

type TListener = (event: { utteranceId: string; reason: TPlaybackEnd }) => void;

// The fake plays back the moment synthesis is asked for, ending with `reason`, or fails.
function fakePorts(behaviour: TPlaybackEnd | "fail" | "hang") {
  const calls: string[] = [];
  const listeners = new Set<TListener>();

  const ports: ISpeakPorts = {
    synthesize: async (request) => {
      calls.push("synthesize");

      if (behaviour === "fail") throw new Error("boom");

      if (behaviour === "hang") return;

      for (const listener of listeners) listener({ utteranceId: "other", reason: "stopped" });

      for (const listener of listeners)
        listener({ utteranceId: request.utteranceId, reason: behaviour });
    },
    cancel: (utteranceId) => calls.push(`cancel ${utteranceId}`),
    stopPlayback: async () => {
      calls.push("stopPlayback");
    },
    onPlaybackEnd: (listener) => {
      listeners.add(listener);

      return { remove: () => listeners.delete(listener) };
    },
  };

  return { ports, calls, listeners };
}

describe("speakChunks", () => {
  test.each([
    ["finished", "finished", ["synthesize"]],
    [
      "barge-in cancels synthesis but leaves playback alone",
      "bargeIn",
      ["synthesize", "cancel u1"],
    ],
  ] as const)("%s", async (_name, reason, expected) => {
    const { ports, calls, listeners } = fakePorts(reason);

    await speakChunks(ports, REQUEST, new AbortController().signal);

    expect(calls).toEqual([...expected]);
    expect(listeners.size).toBe(0);
  });

  test("abort cancels and stops playback", async () => {
    const { ports, calls } = fakePorts("hang");
    const controller = new AbortController();
    const speaking = speakChunks(ports, REQUEST, controller.signal);

    controller.abort();
    await speaking;

    expect(calls).toEqual(["synthesize", "cancel u1", "stopPlayback"]);
  });

  test("a synthesis failure stops everything and is an app error", async () => {
    const { ports, calls } = fakePorts("fail");

    expect(
      await speakChunks(ports, REQUEST, new AbortController().signal).catch(
        (error: unknown) => error,
      ),
    ).toMatchObject({ code: "audio_unavailable" });

    expect(calls).toEqual(["synthesize", "cancel u1", "stopPlayback"]);
  });
});
