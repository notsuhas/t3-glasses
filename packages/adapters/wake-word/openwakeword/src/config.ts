import type { IWakeWordOptions } from "@repo/core/slots";

import { WAKE_MODELS, type IWakeModel } from "./catalog.ts";

export type TWakeConfig =
  | { kind: "ready"; model: IWakeModel; threshold: number; refractoryFrames: number }
  | { kind: "unknown"; requested: string };

const MIN_THRESHOLD = 0.1;

const MAX_THRESHOLD = 0.9;

// One detection per 2 s at 80 ms per score, so one utterance never fires twice.
const REFRACTORY_FRAMES = 25;

export function deriveWakeConfig(options: IWakeWordOptions): TWakeConfig {
  const requested = options.modelId ?? normalizePhrase(options.phrase);
  const model = WAKE_MODELS.find((entry) => entry.id === requested || entry.phrase === requested);

  if (!model) return { kind: "unknown", requested };

  return {
    kind: "ready",
    model,
    threshold: clamp(1 - options.sensitivity, MIN_THRESHOLD, MAX_THRESHOLD),
    refractoryFrames: REFRACTORY_FRAMES,
  };
}

function normalizePhrase(phrase: string): string {
  return phrase
    .toLowerCase()
    .replaceAll(/[^a-z ]/g, "")
    .replaceAll(/\s+/g, " ")
    .trim();
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
