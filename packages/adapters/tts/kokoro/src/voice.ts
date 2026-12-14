import type { IVoiceOptions } from "@repo/core/slots";
import type { IModelFile } from "@repo/native-models";

import { VOICES } from "./catalog.ts";

export type TSynthesis =
  | { kind: "ready"; voice: IModelFile; speed: number }
  | { kind: "unsupported"; language: string };

const DEFAULT_VOICE = "af_heart";

const BRITISH_VOICE = "bf_emma";

const BRITISH = "en-gb";

const MIN_SPEED = 0.5;

const MAX_SPEED = 2;

// The lexicon is US English, so other languages are refused rather than mispronounced.
export function deriveSynthesis(options: IVoiceOptions): TSynthesis {
  const language = options.language.toLowerCase();

  if (!language.startsWith("en")) return { kind: "unsupported", language: options.language };

  const fallback = language === BRITISH ? BRITISH_VOICE : DEFAULT_VOICE;
  const voice = VOICES.get(options.voiceId ?? fallback) ?? VOICES.get(fallback);

  if (!voice) return { kind: "unsupported", language: options.language };

  return { kind: "ready", voice, speed: clampSpeed(options.speed) };
}

function clampSpeed(speed: number): number {
  if (!Number.isFinite(speed)) return 1;

  return Math.min(Math.max(speed, MIN_SPEED), MAX_SPEED);
}
