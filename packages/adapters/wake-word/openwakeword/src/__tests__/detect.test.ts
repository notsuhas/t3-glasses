import { beforeEach, describe, expect, test } from "bun:test";

import type { TModelFetch } from "@repo/native-models";

import { detect, type IDetectPorts } from "../detect.ts";

let calls: string[] = [];

let fetched: TModelFetch = { kind: "ready" };

let events: { name: string }[] = [];

const ports: IDetectPorts = {
  fetch: async (files) => {
    calls.push(`fetch ${files.map((file) => file.name).join(",")}`);

    return fetched;
  },
  uri: (file) => `cache/${file.name}`,
  load: async (config) => {
    calls.push(`load ${config.modelUri} ${config.threshold}`);
  },
  unload: async () => {
    calls.push("unload");
  },
  setEnabled: async (enabled) => {
    calls.push(`enabled ${enabled}`);
  },
  events: async function* () {
    yield* events;
  },
};

async function run(phrase: string): Promise<number> {
  let detections = 0;

  for await (const _ of detect(ports, { phrase, sensitivity: 0.6 }, new AbortController().signal)) {
    detections += 1;
  }

  return detections;
}

describe("detect", () => {
  beforeEach(() => {
    calls = [];
    fetched = { kind: "ready" };
    events = [];
  });

  test("yields each detection, then disables and unloads", async () => {
    events = [{ name: "detected" }, { name: "other" }, { name: "detected" }];

    expect(await run("hey jarvis")).toBe(2);

    expect(calls).toEqual([
      "fetch melspectrogram.onnx,embedding_model.onnx,hey_jarvis_v0.1.onnx",
      "load cache/hey_jarvis_v0.1.onnx 0.4",
      "enabled true",
      "enabled false",
      "unload",
    ]);
  });

  test("a native failure ends detection with an error and still cleans up", async () => {
    events = [{ name: "failed" }];

    expect(await run("hey jarvis").catch((error: unknown) => error)).toMatchObject({
      code: "audio_unavailable",
    });

    expect(calls.slice(-2)).toEqual(["enabled false", "unload"]);
  });

  test("a failed download stops before loading", async () => {
    fetched = { kind: "failed", file: "hey_jarvis_v0.1.onnx", reason: "checksum" };

    expect(await run("hey jarvis").catch((error: unknown) => error)).toMatchObject({
      code: "audio_unavailable",
    });

    expect(calls).toHaveLength(1);
  });

  test("an unknown phrase is a settings error", async () => {
    expect(await run("ok computer").catch((error: unknown) => error)).toMatchObject({
      code: "settings_invalid",
    });

    expect(calls).toEqual([]);
  });
});
