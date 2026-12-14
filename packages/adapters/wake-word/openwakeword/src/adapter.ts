import type { IOptionInfo, IWakeWordAdapter } from "@repo/core/slots";
import { audio, pluginEvents } from "@repo/native-audio";
import { ensureModelFiles, modelFileUri } from "@repo/native-models";

import { detect, type IDetectPorts } from "./detect.ts";
import { PLUGIN_ID, openWakeWord } from "./native.ts";

const MODEL_FOLDER = "openwakeword";

const INFO = {
  id: "openwakeword",
  label: "openWakeWord",
  latency: "instant",
  data: "device",
  cost: "free",
  offline: true,
  notes:
    "Runs on the phone. Wake models download on first use and are CC BY-NC-SA 4.0: personal, non-commercial use only.",
} satisfies IOptionInfo;

const PORTS: IDetectPorts = {
  fetch: async (files, signal) => ensureModelFiles(MODEL_FOLDER, files, signal),
  uri: (file) => modelFileUri(MODEL_FOLDER, file),
  load: async (config) => openWakeWord.load(config),
  unload: async () => openWakeWord.unload(),
  setEnabled: async (enabled) => audio.setPluginEnabled(PLUGIN_ID, enabled),
  events: (signal) => pluginEvents(PLUGIN_ID, signal),
};

export function createOpenWakeWordWakeWordAdapter(): IWakeWordAdapter {
  return {
    describe: () => INFO,
    // PCM reaches the native consumer through the host, so the JS frames go unread.
    detect: (_frames, options, signal) => detect(PORTS, options, signal),
  };
}
