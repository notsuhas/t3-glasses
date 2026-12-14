import type { NativeModule } from "expo";

import type { IVoiceOptions } from "@repo/core/slots";

const MODULE_NAME = "SystemTts";

const PLAYBACK_END = "onPlaybackEnd";
const BARGE_IN = "onBargeIn";
const ERROR = "onError";

const DEFAULT_SPEED = 1;
const MIN_SPEED = 0.5;
const MAX_SPEED = 2;

export interface ISystemVoice {
  id: string;
  label: string;
  language: string;
}

declare class SystemTtsModule extends NativeModule<{
  [ERROR]: (event: { id: string }) => void;
}> {
  voices(): Promise<ISystemVoice[]>;

  start(
    id: string,
    text: string,
    language: string,
    voiceId: string | null,
    speed: number,
  ): Promise<void>;

  stop(id: string): Promise<void>;

  release(id: string): Promise<void>;
}

let sequence = 0;

let active = false;

export async function loadSynthesis(): Promise<SystemTtsModule> {
  const { requireNativeModule } = await import("expo");

  return requireNativeModule<SystemTtsModule>(MODULE_NAME);
}

export async function speakUtterance(
  text: string,
  options: IVoiceOptions,
  signal: AbortSignal,
): Promise<void> {
  const [native, { audio }] = await Promise.all([loadSynthesis(), import("@repo/native-audio")]);

  if (signal.aborted) return;

  if (active) throw new Error("System synthesis is already active.");

  active = true;

  const id = `system-tts-${++sequence}`;

  const speed = Number.isFinite(options.speed)
    ? Math.min(MAX_SPEED, Math.max(MIN_SPEED, options.speed))
    : DEFAULT_SPEED;

  const { promise, resolve } = Promise.withResolvers<"finished" | "stopped" | "error">();
  const abort = () => resolve("stopped");

  const subscriptions = [
    audio.addListener(PLAYBACK_END, (event) => {
      if (event.utteranceId === id) resolve(event.reason === "finished" ? "finished" : "stopped");
    }),
    audio.addListener(BARGE_IN, abort),
    native.addListener(ERROR, (event) => {
      if (event.id === id) resolve("error");
    }),
  ];

  signal.addEventListener("abort", abort, { once: true });

  try {
    const start = native.start(id, text, options.language, options.voiceId ?? null, speed);

    void start.catch(() => resolve("error"));

    const outcome = await promise;

    if (outcome === "finished") {
      await native.release(id);
    } else {
      // Stop promptly, then handle a start that was still waiting for the engine to initialize.
      await native.stop(id);
      await start.catch(() => undefined);
      await native.stop(id);
    }

    if (outcome === "error") throw new Error("Synthesis failed.");
  } finally {
    signal.removeEventListener("abort", abort);

    for (const subscription of subscriptions) subscription.remove();

    active = false;
  }
}
