import { beforeEach, describe, expect, test } from "bun:test";

import type { TSpeechEvent } from "../types.ts";
import { watch, type IWatchPorts } from "../watch.ts";

let calls: string[] = [];

let events: { name: string }[] = [];

const ports: IWatchPorts = {
  load: async (config) => {
    calls.push(`load ${config.minSilenceChunks}`);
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

async function run(): Promise<TSpeechEvent[]> {
  const seen: TSpeechEvent[] = [];

  for await (const event of watch(ports, { silenceMs: 320 }, new AbortController().signal)) {
    seen.push(event);
  }

  return seen;
}

describe("watch", () => {
  beforeEach(() => {
    calls = [];
  });

  test("maps native edges and cleans up", async () => {
    events = [{ name: "speechStart" }, { name: "noise" }, { name: "speechEnd" }];

    expect(await run()).toEqual([{ kind: "start" }, { kind: "end" }]);
    expect(calls).toEqual(["load 10", "enabled true", "enabled false", "unload"]);
  });

  test("a native failure is an error after cleanup", async () => {
    events = [{ name: "speechStart" }, { name: "failed" }];

    expect(await run().catch((error: unknown) => error)).toMatchObject({
      code: "audio_unavailable",
    });

    expect(calls.slice(-2)).toEqual(["enabled false", "unload"]);
  });
});
