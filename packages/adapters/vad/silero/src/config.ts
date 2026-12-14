import type { IVadOptions } from "./types.ts";

export interface IGateConfig {
  threshold: number;
  negThreshold: number;
  minSpeechChunks: number;
  minSilenceChunks: number;
}

// Silero scores 512-sample chunks: 32 ms at 16 kHz.
const CHUNK_MS = 32;

const DEFAULTS = { threshold: 0.5, silenceMs: 700, minSpeechMs: 250 };

// Silero's own hysteresis: speech ends only below threshold minus 0.15.
const HYSTERESIS = 0.15;

const MIN_THRESHOLD = 0.05;

const MAX_THRESHOLD = 0.95;

export function deriveGateConfig(options: IVadOptions): IGateConfig {
  const threshold = clamp(options.threshold ?? DEFAULTS.threshold, MIN_THRESHOLD, MAX_THRESHOLD);

  return {
    threshold,
    negThreshold: Math.max(threshold - HYSTERESIS, MIN_THRESHOLD / 2),
    minSpeechChunks: chunks(options.minSpeechMs ?? DEFAULTS.minSpeechMs),
    minSilenceChunks: chunks(options.silenceMs ?? DEFAULTS.silenceMs),
  };
}

function chunks(ms: number): number {
  return Math.max(1, Math.ceil(ms / CHUNK_MS));
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
