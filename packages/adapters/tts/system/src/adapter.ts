import { AppError } from "@repo/core/errors";
import { type ITtsAdapter, type IVoiceOptions } from "@repo/core/slots";

import { loadSynthesis, speakUtterance, type ISystemVoice } from "./synthesis.ts";

interface ISystemTtsAdapter extends ITtsAdapter {
  voices(): Promise<ISystemVoice[]>;
}

export function createSystemTtsAdapter(): ISystemTtsAdapter {
  return {
    describe: () => ({
      id: "phone",
      label: "System voice",
      latency: "instant",
      data: "device",
      cost: "free",
      offline: true,
      notes: "Uses downloaded system voices.",
    }),

    async voices() {
      try {
        const native = await loadSynthesis();

        return await native.voices();
      } catch {
        throw new AppError("audio_unavailable", "System voices are unavailable.");
      }
    },

    async speak(text: string, options: IVoiceOptions, signal: AbortSignal) {
      if (signal.aborted || !text.trim()) return;

      try {
        await speakUtterance(text, options, signal);
      } catch {
        if (!signal.aborted)
          throw new AppError("audio_unavailable", "System speech synthesis failed.");
      }
    },
  };
}
