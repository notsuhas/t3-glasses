export { audio, type IPcmPlugin } from "./audio.ts";

export type { IPcmEvent, TAudioEvents, TInterruption } from "./events.ts";

export { pluginEvents } from "./plugins.ts";

export { deriveMicCheck, type TMicCheck } from "./mic/check.ts";
export { deriveMicPlan, type IMicPlanInput, type TMicPlan } from "./mic/plan.ts";

export type {
  IAudioPort,
  IAudioRoute,
  ICaptureOptions,
  TAudioPort,
  TCaptureState,
  TListeningMode,
  TMicSource,
} from "./mic/types.ts";

export type { IPlaybackChunk, TPlaybackEnd } from "./playback/types.ts";
