export const DEFAULT_IDLE_GAP_MINUTES = 10;

export interface IThreadPolicy {
  policy?: "idle-gap" | "always-new" | "one-per-day" | "pinned" | "follow-t3";
  idleGapMinutes?: number;
  midRunSpeech?: "steer" | "queue" | "parallel";
  pinnedThreadId?: string | null;
}
