import type { IOptionInfo } from "@repo/core/slots";
import { audio, pluginEvents } from "@repo/native-audio";

import { PLUGIN_ID, sileroVad } from "./native.ts";
import type { IVadAdapter } from "./types.ts";
import { watch, type IWatchPorts } from "./watch.ts";

const INFO = {
  id: "silero-vad",
  label: "Silero VAD",
  latency: "instant",
  data: "device",
  cost: "free",
  offline: true,
  notes: "Runs on the phone with a bundled MIT-licensed model.",
} satisfies IOptionInfo;

const PORTS: IWatchPorts = {
  load: async (config) => sileroVad.load(config),
  unload: async () => sileroVad.unload(),
  setEnabled: async (enabled) => audio.setPluginEnabled(PLUGIN_ID, enabled),
  events: (signal) => pluginEvents(PLUGIN_ID, signal),
};

export function createSileroVadAdapter(): IVadAdapter {
  return {
    describe: () => INFO,
    watch: (options, signal) => watch(PORTS, options, signal),
  };
}
