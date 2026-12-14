import { DEFAULT_IDLE_GAP_MINUTES, type IThreadPolicy } from "./policy.ts";

export type TThreadIntent =
  | { kind: "request" }
  | { kind: "new-thread"; projectId?: string }
  | { kind: "continue-thread"; thread: IThreadActivity };

export interface IThreadActivity {
  threadId: string;
  projectId: string;
  lastRunActivityAtMs?: number;
  activeRunId?: string;
}

export interface IThreadTargetState {
  nowMs: number;
  homeProjectId: string;
  current?: IThreadActivity;
  localDay?: string;
  daily?: IThreadActivity & { localDay: string };
  pinned?: IThreadActivity;
  mostRecent?: IThreadActivity;
}

export type TThreadTarget =
  | { kind: "new"; projectId: string }
  | { kind: "existing"; threadId: string; mode: "start_immediately" | "queue_after_active" }
  | { kind: "existing"; threadId: string; mode: "steer_active"; runId: string };

const MILLISECONDS_PER_MINUTE = 60_000;

function threadWithinIdleGap(
  state: IThreadTargetState,
  idleGapMinutes = DEFAULT_IDLE_GAP_MINUTES,
): IThreadActivity | undefined {
  const { current, nowMs } = state;
  const activity = current?.lastRunActivityAtMs;

  if (activity === undefined) return undefined;

  return nowMs - activity <= idleGapMinutes * MILLISECONDS_PER_MINUTE ? current : undefined;
}

type TPolicy = NonNullable<IThreadPolicy["policy"]>;

type TPolicyPicker = (
  state: IThreadTargetState,
  settings: IThreadPolicy,
) => IThreadActivity | undefined;

const POLICY_PICKERS: Record<TPolicy, TPolicyPicker> = {
  "idle-gap": (state, settings) => threadWithinIdleGap(state, settings.idleGapMinutes),
  "always-new": () => undefined,
  "one-per-day": ({ daily, localDay }) => (daily?.localDay === localDay ? daily : undefined),
  pinned: ({ pinned }, { pinnedThreadId }) =>
    pinned?.threadId === pinnedThreadId ? pinned : undefined,
  "follow-t3": ({ mostRecent }) => mostRecent,
};

function candidateThread(
  intent: TThreadIntent,
  state: IThreadTargetState,
  settings: IThreadPolicy,
): IThreadActivity | undefined {
  if (intent.kind === "continue-thread") return intent.thread;

  if (state.current?.activeRunId) return state.current;

  return POLICY_PICKERS[settings.policy ?? "idle-gap"](state, settings);
}

function existingTarget(
  thread: IThreadActivity,
  midRunSpeech: NonNullable<IThreadPolicy["midRunSpeech"]>,
  homeProjectId: string,
): TThreadTarget {
  const { threadId, activeRunId } = thread;

  if (!activeRunId) return { kind: "existing", threadId, mode: "start_immediately" };

  switch (midRunSpeech) {
    case "steer":
      return { kind: "existing", threadId, mode: "steer_active", runId: activeRunId };
    case "queue":
      return { kind: "existing", threadId, mode: "queue_after_active" };
    case "parallel":
      return { kind: "new", projectId: homeProjectId };
    default: {
      const exhaustive: never = midRunSpeech;

      return exhaustive;
    }
  }
}

export function deriveThreadTarget(
  intent: TThreadIntent,
  state: IThreadTargetState,
  settings: IThreadPolicy = {},
): TThreadTarget {
  const { homeProjectId } = state;
  const { midRunSpeech = "steer" } = settings;

  if (intent.kind === "new-thread") {
    return { kind: "new", projectId: intent.projectId ?? homeProjectId };
  }

  const thread = candidateThread(intent, state, settings);

  return thread
    ? existingTarget(thread, midRunSpeech, homeProjectId)
    : { kind: "new", projectId: homeProjectId };
}
